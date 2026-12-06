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
        cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(12000) });
    } catch {
      this.conexao.registrarServidor?.(false);
      throw new ErroApi('Servidor indisponível. Os dados estão neste dispositivo. O envio será tentado novamente automaticamente.');
    }
    this.conexao.registrarServidor?.(resposta.status < 500);
    if (!resposta.ok) {
      let mensagem = `A API respondeu ${resposta.status}.`;
      try {
        const erro = await resposta.json();
        mensagem = erro.erro ?? erro.mensagem ?? erro.message ?? mensagem;
        if (Array.isArray(erro.campos) && erro.campos.length) mensagem += ': ' + erro.campos.join('; ');
      } catch { /* Sem JSON. */ }
      if (resposta.status === 401) mensagem = 'Seu acesso precisa ser renovado. Entre novamente; as pendências locais serão mantidas.';
      throw new ErroApi(mensagem, resposta.status);
    }
    if (binario) return resposta.blob();
    const texto = await resposta.text();
    if (!texto) return null;
    try { return JSON.parse(texto); } catch { return texto; }
  }
  entrar(credencial, senha) { return this.pedir('/auth/login', { metodo: 'POST', publico: true, dados: { credencial, senha } }); }
  profissional() { return this.pedir('/auth/me'); }
  auditoria(fonte) {
    const rotas = { java: '/auditoria/acessos', python: '/pdf-api/auditoria', node: '/email-api/auditoria', offline: '/auditoria/offline', alteracoes: '/auditoria/clinica' };
    if (!Object.hasOwn(rotas, fonte)) throw new ErroApi('Tipo de auditoria inválido.');
    return this.pedir(rotas[fonte]);
  }
  medicamentos() { return this.pedir('/medicamento'); }
  cadastrarMedicamento(dados) { return this.pedir('/medicamento', { metodo: 'POST', dados }); }
  editarMedicamento(id, dados) { return this.pedir(`/medicamento/${encodeURIComponent(id)}`, { metodo: 'PUT', dados }); }
  inativarMedicamento(id) { return this.pedir(`/medicamento/${encodeURIComponent(id)}`, { metodo: 'DELETE' }); }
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
