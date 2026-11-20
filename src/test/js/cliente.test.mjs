import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial, enfileirar, operacaoPronta, confirmarOperacao, incorporarSnapshot, prepararReenvio, aceitarServidor, registrarLog, copiar, novoId } from '../../main/resources/static/cliente/modelo.js';
import { Sincronizacao } from '../../main/resources/static/cliente/sincronizacao.js';
import { ApiRemota } from '../../main/resources/static/cliente/api.js';
import { RepositorioAtendimentos } from '../../main/resources/static/cliente/repositorio.js';

function ficha() {
  const pessoa = { id: novoId(), nome: 'Pessoa fictícia', documento: null, dataNascimento: null };
  const prontuario = { id: novoId(), pessoaId: pessoa.id, alergias: 'Não informadas', historico: '' };
  const atendimento = { id: novoId(), prontuarioId: prontuario.id, ocorridoEm: '2026-11-20T13:00:00Z', glasgow: 15,
    protocoloTriagem: 'START', classificacao: 'VERDE', observacoes: 'Ficha fictícia', sinaisVitais: null, medicamentos: [] };
  return { pessoa, prontuario, atendimento };
}
function estadoComFila() {
  const estado = estadoInicial(), dados = ficha();
  enfileirar(estado, 'PESSOA', dados.pessoa); enfileirar(estado, 'PRONTUARIO', dados.prontuario); enfileirar(estado, 'ATENDIMENTO', dados.atendimento);
  return { estado, ...dados };
}
class BancoMemoria {
  constructor(estado) { this.nome = 'teste-cliente'; this.estado = copiar(estado); }
  async ler() { return copiar(this.estado); }
  async alterar(fn) { const nova = copiar(this.estado); const resultado = fn(nova); this.estado = nova; return resultado; }
}
function servidor() {
  const registros = estadoInicial(), operacoes = new Map(), eventos = new Set(), pedidos = [];
  return { registros, operacoes, pedidos,
    async enviar(op) {
      pedidos.push(copiar(op));
      if (!operacoes.has(op.operacaoId)) {
        const registro = { ...op.dados, versao: op.acao === 'CRIAR' ? 0 : op.versaoBase + 1 };
        const tabela = { PESSOA: 'pessoas', PRONTUARIO: 'prontuarios', ATENDIMENTO: 'atendimentos' }[op.tipo];
        registros[tabela] = registros[tabela].filter(r => r.id !== op.id); registros[tabela].push(registro);
        operacoes.set(op.operacaoId, { operacaoId: op.operacaoId, status: 'SINCRONIZADO', registro });
      }
      return [copiar(operacoes.get(op.operacaoId))];
    },
    async receber() { return copiar(registros); },
    async logs(lote) {
      let recebidos = 0;
      for (const e of lote) if (!eventos.has(e.eventoId)) { eventos.add(e.eventoId); recebidos++; }
      return { recebidos, repetidos: lote.length - recebidos };
    }
  };
}
test('cadastro offline mantém pessoa, prontuário, atendimento e dependências', () => {
  const { estado, pessoa, prontuario, atendimento } = estadoComFila();
  assert.equal(estado.pessoas[0].id, pessoa.id); assert.equal(estado.prontuarios[0].id, prontuario.id); assert.equal(estado.atendimentos[0].id, atendimento.id);
  assert.equal(new Set(estado.fila.map(op => op.operacaoId)).size, 3);
  assert.deepEqual(estado.fila[1].dependencias, [estado.fila[0].operacaoId]);
  assert.deepEqual(estado.fila[2].dependencias, [estado.fila[1].operacaoId]); assert.equal(estado.logs.length, 3);
});
test('conflito na pessoa bloqueia o envio dos filhos', () => {
  const { estado } = estadoComFila(); estado.fila[0].estado = 'CONFLITO'; assert.equal(operacaoPronta(estado), undefined);
});
test('confirmação libera as operações na ordem correta', () => {
  const { estado } = estadoComFila();
  for (const tipo of ['PESSOA', 'PRONTUARIO', 'ATENDIMENTO']) {
    const op = operacaoPronta(estado); assert.equal(op.tipo, tipo); confirmarOperacao(estado, op.operacaoId, { ...op.dados, versao: 0 });
  }
  assert.equal(estado.fila.length, 0);
});
test('snapshot atualiza cadastros sem sobrescrever dados pendentes', () => {
  const { estado, pessoa } = estadoComFila();
  incorporarSnapshot(estado, { pessoas: [{ ...pessoa, nome: 'Servidor', versao: 8 }], medicamentos: [{ id: novoId(), nome: 'Novo cadastro' }] });
  assert.equal(estado.pessoas[0].nome, pessoa.nome); assert.equal(estado.medicamentos[0].nome, 'Novo cadastro'); assert.ok(estado.ultimoSync);
});
test('resposta antiga preserva a edição local posterior', () => {
  const estado = estadoInicial(), { pessoa } = ficha(); enfileirar(estado, 'PESSOA', pessoa); const primeira = copiar(estado.fila[0]);
  enfileirar(estado, 'PESSOA', { ...pessoa, nome: 'Nome revisado' }); confirmarOperacao(estado, primeira.operacaoId, { ...pessoa, versao: 0 });
  assert.equal(estado.pessoas[0].nome, 'Nome revisado'); assert.equal(estado.fila.length, 1); assert.equal(estado.fila[0].versaoBase, 0);
});
test('edição mantém a versão que estava no formulário', () => {
  const estado = estadoInicial(), { pessoa } = ficha(); estado.pessoas.push({ ...pessoa, versao: 5 });
  enfileirar(estado, 'PESSOA', { ...pessoa, nome: 'Edição antiga', versao: 2 }); assert.equal(estado.fila[0].versaoBase, 2);
});
test('revisão de conflito troca chave, versão e dependências', () => {
  const estado = estadoInicial(), { pessoa, prontuario } = ficha(); estado.pessoas.push({ ...pessoa, versao: 1 });
  enfileirar(estado, 'PESSOA', { ...pessoa, nome: 'Meu nome' }); enfileirar(estado, 'PRONTUARIO', prontuario);
  const primeira = estado.fila[0].operacaoId;
  estado.fila[0].estado = 'CONFLITO'; estado.fila[0].registroServidor = { ...pessoa, nome: 'Outro nome', versao: 8 };
  prepararReenvio(estado, primeira);
  assert.notEqual(estado.fila[0].operacaoId, primeira); assert.equal(estado.fila[0].versaoBase, 8);
  assert.equal(estado.fila[0].dados.nome, 'Meu nome'); assert.equal(estado.pessoas[0].versao, 9);
  assert.deepEqual(estado.fila[1].dependencias, [estado.fila[0].operacaoId]);
});
test('escolher servidor mantém os filhos e libera as dependências', () => {
  const estado = estadoInicial(), { pessoa, prontuario } = ficha(); estado.pessoas.push({ ...pessoa, versao: 0 });
  enfileirar(estado, 'PESSOA', { ...pessoa, nome: 'Local' }); enfileirar(estado, 'PRONTUARIO', prontuario);
  const op = estado.fila[0]; op.estado = 'CONFLITO'; op.registroServidor = { ...pessoa, nome: 'Servidor', versao: 3 };
  aceitarServidor(estado, op.operacaoId);
  assert.equal(estado.pessoas[0].nome, 'Servidor'); assert.equal(estado.fila.length, 1); assert.equal(operacaoPronta(estado).tipo, 'PRONTUARIO');
});
test('correção de operação recusada mantém ação, troca chave e atualiza dependências', () => {
  const { estado, pessoa } = estadoComFila(), antiga = estado.fila[0].operacaoId; estado.fila[0].estado = 'ERRO';
  enfileirar(estado, 'PESSOA', { ...pessoa, nome: 'Corrigido' });
  assert.equal(estado.fila[0].acao, 'CRIAR'); assert.notEqual(estado.fila[0].operacaoId, antiga); assert.equal(estado.fila.length, 3);
  assert.deepEqual(estado.fila[1].dependencias, [estado.fila[0].operacaoId]);
});
test('offline não chama a rede', async () => {
  const { estado } = estadoComFila(), banco = new BancoMemoria(estado);
  await new Sincronizacao(banco, { enviar() { assert.fail('Não deve chamar a rede'); } }, { online: false }).executar();
  assert.equal((await banco.ler()).fila.length, 3);
});
test('timeout após gravação repete exatamente a operação sem duplicação', async () => {
  const { estado } = estadoComFila(), banco = new BancoMemoria(estado), api = servidor(); const enviar = api.enviar.bind(api); let interromper = true;
  api.enviar = async op => { const resposta = await enviar(op); if (interromper) { interromper = false; throw new Error('Conexão interrompida'); } return resposta; };
  const sync = new Sincronizacao(banco, api, { online: true });
  await assert.rejects(sync.executar(), /Conexão interrompida/); assert.equal((await banco.ler()).fila.length, 3);
  await sync.executar();
  assert.deepEqual(api.pedidos[0], api.pedidos[1]); assert.equal(api.operacoes.size, 3); assert.equal(api.registros.atendimentos.length, 1);
  assert.equal((await banco.ler()).fila.length, 0); assert.equal((await banco.ler()).logs.length, 0);
});
test('resposta incompleta mantém a operação para reenvio', async () => {
  const { estado } = estadoComFila(), banco = new BancoMemoria(estado);
  await assert.rejects(new Sincronizacao(banco, { enviar: async () => [] }, { online: true }).executar(), /incompleta/);
  assert.equal((await banco.ler()).fila.length, 3);
});
test('confirmação de logs não remove evento criado durante o pedido', async () => {
  const estado = estadoInicial(); registrarLog(estado, 'TESTE'); const banco = new BancoMemoria(estado), api = servidor();
  api.logs = async lote => { await banco.alterar(atual => registrarLog(atual, 'NOVO_EVENTO')); return { recebidos: lote.length, repetidos: 0 }; };
  await new Sincronizacao(banco, api, { online: true }).executar();
  const atual = await banco.ler(); assert.equal(atual.logs.length, 1); assert.equal(atual.logs[0].acao, 'NOVO_EVENTO');
});
test('adapter HTTP envia token e contratos da Java sem metadados da fila local', async () => {
  const anterior = globalThis.fetch, pedidos = [];
  globalThis.fetch = async (rota, opcoes) => { pedidos.push({ rota, opcoes }); return new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  try {
    const { estado } = estadoComFila(), api = new ApiRemota({ online: true }, () => ({ token: 'token-ficticio' }));
    await api.enviar(estado.fila[0]); await api.receber(); await api.logs(estado.logs);
    assert.equal(pedidos[0].rota, '/sync'); assert.equal(pedidos[0].opcoes.headers.Authorization, 'Bearer token-ficticio');
    assert.equal(pedidos[0].opcoes.credentials, 'omit');
    const enviada = JSON.parse(pedidos[0].opcoes.body).operacoes[0];
    assert.equal(enviada.operacaoId, estado.fila[0].operacaoId); assert.equal(enviada.estado, undefined); assert.equal(enviada.dependencias, undefined);
    assert.equal(pedidos[1].opcoes.method, 'GET'); assert.equal(pedidos[2].rota, '/log');
    assert.equal(JSON.parse(pedidos[2].opcoes.body).eventos.length, 3);
  } finally { globalThis.fetch = anterior; }
});
test('adapter HTTP não transmite dados no modo offline', async () => {
  const anterior = globalThis.fetch; globalThis.fetch = () => assert.fail('A rede não deve ser chamada');
  try { await assert.rejects(new ApiRemota({ online: false }, () => null).receber(), /Modo offline/); }
  finally { globalThis.fetch = anterior; }
});
test('repository salva a ficha completa em uma transação local', async () => {
  const banco = new BancoMemoria(estadoInicial()), dados = ficha(); let transacoes = 0;
  const alterar = banco.alterar.bind(banco);
  banco.alterar = fn => { transacoes++; return alterar(fn); };
  await new RepositorioAtendimentos(banco).salvarFicha(dados.pessoa, dados.prontuario, dados.atendimento);
  assert.equal(transacoes, 1); assert.equal((await banco.ler()).fila.length, 3);
});
