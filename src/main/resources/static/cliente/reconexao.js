// Retoma o envio mesmo quando a rede volta antes do servidor estar disponível.
export class SincronizacaoAutomatica {
  constructor(conexao, tentar, relogio = globalThis) {
    this.conexao = conexao; this.tentar = tentar; this.relogio = relogio;
    this.ativo = false; this.falhas = 0; this.emCurso = false; this.suspenso = false;
  }
  iniciar() { this.parar(); this.ativo = true; this.falhas = 0; this.suspenso = false; this.agendar(0); }
  parar() { this.ativo = false; this.relogio.clearTimeout(this.timer); this.timer = null; }
  solicitar() {
    if (!this.ativo || this.suspenso) return;
    this.falhas = 0;
    if (this.emCurso) { this.repetir = true; return; }
    this.agendar(0);
  }
  agendar(atraso) {
    this.relogio.clearTimeout(this.timer);
    if (this.ativo && !this.suspenso) this.timer = this.relogio.setTimeout(() => this.executar(), atraso);
  }
  async executar() {
    if (!this.ativo || this.suspenso || this.emCurso) return;
    if (!this.conexao.online) { this.agendar(5000); return; }
    this.emCurso = true;
    let erro;
    try { erro = await this.tentar(); } catch (falha) { erro = falha; }
    finally { this.emCurso = false; }
    if (!this.ativo) return;
    if (erro?.status === 401 || erro?.status === 403) { this.suspenso = true; return; }
    if (this.repetir) { this.repetir = false; this.agendar(0); return; }
    this.falhas = erro ? this.falhas + 1 : 0;
    // Sem erro: uma verificação por minuto. Falhas: 5, 10, 20, 40 e até 60 s.
    this.agendar(erro ? Math.min(60000, 5000 * 2 ** Math.min(this.falhas - 1, 4)) : 60000);
  }
}
