export class ErroApi extends Error {
  constructor(mensagem, status = 0) { super(mensagem); this.status = status; }
}

// Repository remoto / Adapter HTTP: a interface não usa fetch diretamente.
export class ApiRemota {
  constructor(conexao, sessao) { this.conexao = conexao; this.sessao = sessao; }
  async pedir(rota, { metodo = 'GET', dados, chave, binario = false, publico = false } = {}) {
    if (!this.conexao.online) throw new ErroApi('Modo offline: o registro permanece salvo neste dispositivo.');
    const headers = { Accept: binario ? 'application/pdf' : 'application/json' };
    if (dados !== undefined) headers['Content-Type'] = 'application/json';
    if (!publico) headers.Authorization = `Bearer ${this.sessao()?.token ?? ''}`;
    if (chave) headers['Idempotency-Key'] = chave;
    let resposta;
    try {
      resposta = await fetch(rota, { method: metodo, headers, body: dados === undefined ? undefined : JSON.stringify(dados),
        cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(20000) });
    } catch { throw new ErroApi('Servidor indisponível. Os dados locais e as pendências foram mantidos.'); }
    if (!resposta.ok) {
      let mensagem = `A API respondeu ${resposta.status}.`;
      try { const erro = await resposta.json(); mensagem = erro.erro ?? erro.mensagem ?? erro.message ?? mensagem; } catch { /* Sem JSON. */ }
      if (resposta.status === 401) mensagem = 'Seu acesso precisa ser renovado. Entre novamente; as pendências locais serão mantidas.';
      throw new ErroApi(mensagem, resposta.status);
    }
    if (binario) return resposta.blob();
    const texto = await resposta.text();
    if (!texto) return null;
    try { return JSON.parse(texto); } catch { return texto; }
  }
  entrar(credencial, senha) { return this.pedir('/auth/login', { metodo: 'POST', publico: true, dados: { credencial, senha } }); }
  receber() { return this.pedir('/sync'); }
  enviar(operacao) {
    const { operacaoId, id, tipo, acao, versaoBase, dados } = operacao;
    return this.pedir('/sync', { metodo: 'POST', dados: { operacoes: [{ operacaoId, id, tipo, acao, versaoBase, dados }] } });
  }
  logs(eventos) { return this.pedir('/log', { metodo: 'POST', dados: { eventos } }); }
  pdf(id) { return this.pedir(`/atendimento/${encodeURIComponent(id)}/pdf`, { binario: true }); }
  email(id, destinatario, chave) {
    return this.pedir(`/atendimento/${encodeURIComponent(id)}/email`, { metodo: 'POST', chave, dados: { destinatario } });
  }
}
