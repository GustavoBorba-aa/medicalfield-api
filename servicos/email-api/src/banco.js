import pg from 'pg';
import { ErroHttp } from './erro.js';

// Repository: SQL e concorrência ficam fora da rota e do envio SMTP.
export class Banco {
  constructor(config) { this.pool = new pg.Pool(config.banco); }
  async registrarLog(r) {
    await this.pool.query(`INSERT INTO servico_log_acesso
      (servico,data_hora,ip_cliente,profissional_id,metodo,rota,status_code,duracao_ms)
      VALUES ('email-api',$1,$2,$3,$4,$5,$6,$7)`, [r.dataHora, r.ipCliente, r.profissionalId, r.metodo, r.rota, r.statusCode, r.duracaoMs]);
  }
  async listarLogs() { return (await this.pool.query("SELECT * FROM servico_log_acesso WHERE servico='email-api' ORDER BY id DESC LIMIT 100")).rows; }
  async recuperarInterrompidos() {
    // Após um encerramento inesperado, não reenviar algo que pode ter sido aceito pelo SMTP.
    await this.pool.query("UPDATE email_envio SET estado='INCERTO',atualizado_em=now(),erro_codigo='PROCESSO_INTERROMPIDO' WHERE estado='PROCESSANDO'");
  }
  async reservar(profissionalId, chave, hash, destinatario, assunto) {
    const criado = await this.pool.query(`INSERT INTO email_envio(profissional_id,chave,hash_requisicao,destinatario,assunto,estado)
      VALUES ($1,$2,$3,$4,$5,'PROCESSANDO') ON CONFLICT (profissional_id,chave) DO NOTHING RETURNING *`, [profissionalId, chave, hash, destinatario, assunto]);
    if (criado.rowCount) return { novo: true, registro: criado.rows[0] };
    const anterior = await this.consultar(profissionalId, chave);
    if (anterior.hash_requisicao !== hash) throw new ErroHttp(409, 'Chave reutilizada com dados diferentes');
    if (anterior.estado === 'ENVIADO') return { novo: false, registro: anterior };
    if (anterior.estado === 'FALHA') {
      const retomado = await this.pool.query(`UPDATE email_envio SET estado='PROCESSANDO',atualizado_em=now(),erro_codigo=null
        WHERE profissional_id=$1 AND chave=$2 AND estado='FALHA' RETURNING *`, [profissionalId, chave]);
      if (retomado.rowCount) return { novo: true, registro: retomado.rows[0] };
    }
    throw new ErroHttp(409, anterior.estado === 'INCERTO' ? 'O resultado do envio anterior é incerto. Confira a caixa de e-mail e a auditoria antes de solicitar outro envio.' : 'Este envio já está em processamento. Aguarde e consulte novamente com a mesma chave.');
  }
  async consultar(profissionalId, chave) {
    const resultado = await this.pool.query('SELECT * FROM email_envio WHERE profissional_id=$1 AND chave=$2', [profissionalId, chave]);
    if (!resultado.rowCount) throw new ErroHttp(404, 'Envio não encontrado');
    return resultado.rows[0];
  }
  async finalizar(profissionalId, chave, estado, messageId = null, codigo = null) {
    await this.pool.query('UPDATE email_envio SET estado=$3,message_id=$4,erro_codigo=$5,atualizado_em=now() WHERE profissional_id=$1 AND chave=$2',
      [profissionalId, chave, estado, messageId, codigo]);
  }
  async fechar() { await this.pool.end(); }
}
