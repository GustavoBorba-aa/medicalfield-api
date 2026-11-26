import { operacaoPronta, confirmarOperacao, incorporarSnapshot, prepararReenvio, aceitarServidor, copiar } from './modelo.js?v=20261123.3';

// Facade: a tela chama sincronizar; os repositories cuidam de cada origem dos dados.
export class Sincronizacao {
  constructor(banco, api, conexao, atualizar = () => {}) {
    this.banco = banco; this.api = api; this.conexao = conexao; this.atualizar = atualizar;
  }
  executar() {
    this.repetir = true;
    if (this.execucao) return this.execucao;
    const trabalho = async () => {
      do { this.repetir = false; await this.rodar(); } while (this.repetir && this.conexao.online);
    };
    const tarefa = globalThis.navigator?.locks
      ? navigator.locks.request(`sync-${this.banco.nome}`, trabalho) : trabalho();
    this.execucao = tarefa.finally(() => { this.execucao = null; this.atualizar(); });
    return this.execucao;
  }
  async rodar() {
    if (!this.conexao.online) return;
    await this.atualizar('Sincronizando…');
    // Envio ordenado: dependências recusadas bloqueiam os filhos, sem perder dados.
    for (let i = 0; i < 500 && this.conexao.online; i++) {
      const estado = await this.banco.ler();
      const op = operacaoPronta(estado);
      if (!op) break;
      const resultados = await this.api.enviar(copiar(op));
      const resultado = Array.isArray(resultados) && resultados.find(r => r.operacaoId === op.operacaoId);
      if (!resultado || !['SINCRONIZADO', 'CONFLITO', 'ERRO'].includes(resultado.status)) {
        throw new Error('Resposta de sincronização incompleta. A operação foi mantida para reenvio com a mesma chave.');
      }
      await this.banco.alterar(atual => {
        if (resultado.status === 'SINCRONIZADO') confirmarOperacao(atual, op.operacaoId, resultado.registro);
        else {
          const pendente = atual.fila.find(p => p.operacaoId === op.operacaoId);
          if (pendente) {
            pendente.estado = resultado.status;
            pendente.erro = resultado.erro;
            pendente.registroServidor = resultado.registro;
          }
        }
      });
    }
    if (!this.conexao.online) return;
    const snapshot = await this.api.receber();
    await this.banco.alterar(atual => incorporarSnapshot(atual, snapshot));
    const eventos = (await this.banco.ler()).logs;
    if (eventos.length && this.conexao.online) {
      // Limite do lote; eventos criados durante o envio permanecem para o próximo.
      for (let inicio = 0; inicio < eventos.length && this.conexao.online; inicio += 100) {
        const lote = eventos.slice(inicio, inicio + 100);
        const resposta = await this.api.logs(lote);
        if ((resposta?.recebidos ?? 0) + (resposta?.repetidos ?? 0) !== lote.length) throw new Error('Confirmação dos logs incompleta. Os eventos foram mantidos.');
        const enviados = new Set(lote.map(e => e.eventoId));
        await this.banco.alterar(atual => { atual.logs = atual.logs.filter(e => !enviados.has(e.eventoId)); });
      }
    }
    await this.atualizar();
  }
  revisar(id, manterLocal) {
    return this.banco.alterar(atual => manterLocal ? prepararReenvio(atual, id) : aceitarServidor(atual, id));
  }
}
