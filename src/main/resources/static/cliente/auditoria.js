const SERVICOS = { java: 'Java', python: 'Python (PDF)', node: 'Node.js (e-mail)', offline: 'Eventos offline', alteracoes: 'Alterações de dados' };
const texto = valor => valor == null ? '' : String(valor);
const normalizarTexto = valor => texto(valor).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
const horario = valor => Date.parse(valor) || 0;

export function normalizarAcesso(registro, servico) {
  return { id: registro.id, servico, dataHora: registro.dataHora ?? registro.data_hora,
    ipCliente: registro.ipCliente ?? registro.ip_cliente, profissionalId: registro.profissionalId ?? registro.profissional_id ?? null,
    metodo: registro.metodo, rota: registro.rota, statusCode: registro.statusCode ?? registro.status_code,
    duracaoMs: registro.duracaoMs ?? registro.duracao_ms };
}

export function filtrarAuditoria(registros, { busca = '', servico = '', status = '' } = {}) {
  const termo = normalizarTexto(busca.trim());
  return registros.filter(r => (!servico || r.servico === servico)
    && (!status || (status === 'erro' ? Number(r.statusCode) >= 400 : Number(r.statusCode) > 0 && Number(r.statusCode) < 400))
    && (!termo || [r.dataHora, SERVICOS[r.servico], r.ipCliente, r.profissionalId, r.metodo, r.rota,
      r.statusCode, r.acao, r.tipo, r.entidadeId, r.detalhe].some(v => normalizarTexto(v).includes(termo))));
}

export async function consultarAuditoria(api, tipo) {
  const fontes = tipo === 'acessos' ? ['java', 'python', 'node'] : [tipo];
  const respostas = await Promise.allSettled(fontes.map(async fonte => {
    const registros = await api.auditoria(fonte);
    if (!Array.isArray(registros)) throw new Error('O servidor não devolveu uma lista de registros.');
    return registros.map(r => tipo === 'acessos' ? normalizarAcesso(r, fonte) : { ...r, servico: fonte, dataHora: r.ocorridoEm });
  }));
  const registros = [], avisos = [], erros = [];
  respostas.forEach((resposta, i) => {
    if (resposta.status === 'fulfilled') registros.push(...resposta.value);
    else { erros.push(resposta.reason); avisos.push(`${SERVICOS[fontes[i]]}: ${resposta.reason.message}`); }
  });
  registros.sort((a, b) => horario(b.dataHora) - horario(a.dataHora));
  return { registros, avisos, erros };
}

function criar(tag, conteudo, classe) {
  const el = document.createElement(tag);
  if (conteudo !== undefined) el.textContent = texto(conteudo);
  if (classe) el.className = classe;
  return el;
}
function data(valor) {
  return valor && Number.isFinite(Date.parse(valor)) ? new Date(valor).toLocaleString('pt-BR') : 'Não informada';
}
function jsonLegivel(valor) {
  if (valor == null) return 'Sem registro anterior.';
  try { return JSON.stringify(JSON.parse(valor), null, 2); } catch { return texto(valor); }
}

// Os resultados administrativos ficam somente na memória da tela e são descartados ao sair.
export class PainelAuditoria {
  constructor(raiz, api, conexao, profissional, aoErro = () => {}, aoAtualizar = () => {}) {
    this.raiz = raiz; this.api = api; this.conexao = conexao; this.profissional = profissional;
    this.aoErro = aoErro; this.aoAtualizar = aoAtualizar;
    this.$ = seletor => raiz.querySelector(seletor);
    this.$('#atualizar-auditoria').addEventListener('click', () => this.carregar());
    this.$('#tipo-auditoria').addEventListener('change', () => { this.limpar(false); this.carregar(); });
    for (const id of ['#busca-auditoria', '#servico-auditoria', '#status-auditoria']) {
      this.$(id).addEventListener('input', () => { this.pagina = 0; this.renderizar(); });
    }
    this.$('#anterior-auditoria').addEventListener('click', () => { this.pagina--; this.renderizar(); });
    this.$('#proxima-auditoria').addEventListener('click', () => { this.pagina++; this.renderizar(); });
    this.limpar();
  }
  limpar(restaurarTipo = true) {
    this.pedido = (this.pedido ?? 0) + 1; this.registros = []; this.pagina = 0; this.executando = false; this.carregou = false;
    if (restaurarTipo) this.$('#tipo-auditoria').value = 'acessos';
    for (const id of ['#busca-auditoria', '#servico-auditoria', '#status-auditoria']) this.$(id).value = '';
    this.$('#aviso-auditoria').textContent = ''; this.$('#aviso-auditoria').hidden = true;
    this.renderizar(); this.atualizarRede();
  }
  atualizarRede() {
    this.$('#atualizar-auditoria').disabled = !this.conexao.online || this.executando;
    this.$('#rede-auditoria').hidden = this.conexao.online;
  }
  abrir() { if (!this.carregou && !this.executando) this.carregar(); }
  async carregar() {
    if (!this.profissional()?.administrador || !this.conexao.online || this.executando) { this.atualizarRede(); return; }
    const pedido = ++this.pedido, tipo = this.$('#tipo-auditoria').value;
    this.executando = true; this.$('#situacao-auditoria').textContent = 'Consultando os registros…'; this.atualizarRede();
    try {
      const resultado = await consultarAuditoria(this.api, tipo);
      if (pedido !== this.pedido) return;
      this.registros = resultado.registros; this.carregou = true; this.pagina = 0;
      this.$('#aviso-auditoria').textContent = resultado.avisos.join(' ');
      this.$('#aviso-auditoria').hidden = !resultado.avisos.length;
      for (const erro of resultado.erros) this.aoErro(erro);
      this.renderizar();
    } catch (erro) {
      if (pedido !== this.pedido) return;
      this.$('#aviso-auditoria').textContent = erro.message; this.$('#aviso-auditoria').hidden = false; this.aoErro(erro);
    } finally {
      if (pedido === this.pedido) { this.executando = false; this.atualizarRede(); this.aoAtualizar(); }
    }
  }
  renderizar() {
    const tipo = this.$('#tipo-auditoria').value, acessos = tipo === 'acessos';
    this.$('#filtro-servico-auditoria').hidden = this.$('#filtro-status-auditoria').hidden = !acessos;
    this.$('#busca-auditoria').placeholder = acessos ? 'Rota, IP ou profissional' : 'Ação, tipo, entidade ou profissional';
    this.$('#limite-auditoria').textContent = acessos ? 'Últimos 200 acessos Java e 100 de cada API externa. Horários exibidos no fuso deste dispositivo.'
      : tipo === 'offline' ? 'Últimos 200 eventos recebidos. Eventos locais aparecem aqui depois da sincronização.' : 'Últimas 200 alterações. Abra os detalhes para comparar os dados.';
    const registros = filtrarAuditoria(this.registros, { busca: this.$('#busca-auditoria').value,
      servico: acessos ? this.$('#servico-auditoria').value : '', status: acessos ? this.$('#status-auditoria').value : '' });
    const paginas = Math.ceil(registros.length / 50); this.pagina = Math.max(0, Math.min(this.pagina, paginas - 1));
    const cab = criar('tr');
    const colunas = acessos ? ['Data e hora', 'API', 'Profissional (ID)', 'IP', 'Método', 'Rota', 'Status', 'Duração (ms)']
      : tipo === 'offline' ? ['Ocorrido em', 'Recebido em', 'Profissional (ID)', 'Ação', 'Entidade (ID)', 'Detalhe']
        : ['Data e hora', 'Profissional (ID)', 'Tipo', 'Entidade (ID)', 'Dados alterados'];
    colunas.forEach(nome => { const th = criar('th', nome); th.scope = 'col'; cab.append(th); });
    this.$('#cabecalho-auditoria').replaceChildren(cab);
    const corpo = this.$('#lista-auditoria'); corpo.replaceChildren();
    for (const r of registros.slice(this.pagina * 50, (this.pagina + 1) * 50)) {
      const linha = criar('tr');
      const valores = acessos ? [data(r.dataHora), SERVICOS[r.servico], r.profissionalId ?? 'Não autenticado', r.ipCliente, r.metodo, r.rota, r.statusCode, r.duracaoMs]
        : tipo === 'offline' ? [data(r.dataHora), data(r.recebidoEm), r.profissionalId, r.acao, r.entidadeId, r.detalhe]
          : [data(r.dataHora), r.profissionalId, r.tipo, r.entidadeId];
      valores.forEach((valor, indice) => {
        const td = criar('td', valor ?? 'Não informado');
        if (acessos && indice === 6) { td.replaceChildren(criar('span', valor, Number(valor) >= 400 ? 'selo erro' : 'selo')); }
        linha.append(td);
      });
      if (tipo === 'alteracoes') {
        const td = criar('td'), detalhes = criar('details'); detalhes.append(criar('summary', 'Ver antes e depois'));
        detalhes.addEventListener('toggle', () => {
          if (!detalhes.open || detalhes.children.length > 1) return;
          detalhes.append(criar('h3', 'Antes'), criar('pre', jsonLegivel(r.anterior)), criar('h3', 'Depois'), criar('pre', jsonLegivel(r.posterior)));
        });
        td.append(detalhes); linha.append(td);
      }
      corpo.append(linha);
    }
    this.$('#situacao-auditoria').textContent = this.carregou ? `${registros.length} registro(s) encontrado(s) entre ${this.registros.length} carregado(s).` : 'Selecione o tipo de registro e use Atualizar logs.';
    this.$('#vazio-auditoria').hidden = registros.length > 0;
    this.$('#vazio-auditoria').textContent = this.carregou ? 'Nenhum registro encontrado para esta consulta.' : 'Use Atualizar logs para consultar os registros.';
    this.$('#pagina-auditoria').textContent = paginas ? `Página ${this.pagina + 1} de ${paginas}` : '';
    this.$('#anterior-auditoria').hidden = this.pagina === 0; this.$('#proxima-auditoria').hidden = this.pagina + 1 >= paginas;
  }
}
