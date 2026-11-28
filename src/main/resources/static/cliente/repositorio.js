import { enfileirar, registrarLog } from './modelo.js?v=20261127.3';

export class RepositorioAtendimentos {
  constructor(banco) { this.banco = banco; }
  salvarFicha(pessoa, prontuario, atendimento) {
    // Tudo é confirmado junto: não existe atendimento local sem sua fila de envio.
    return this.banco.alterar(estado => {
      enfileirar(estado, 'PESSOA', pessoa);
      enfileirar(estado, 'PRONTUARIO', prontuario);
      enfileirar(estado, 'ATENDIMENTO', atendimento);
    });
  }
  registrarAcao(acao, detalhe) { return this.banco.alterar(estado => registrarLog(estado, acao, null, detalhe)); }
}
