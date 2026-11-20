import { BancoLocal } from './banco.js';
import { ApiRemota } from './api.js';
import { Conexao } from './conexao.js';
import { RepositorioAtendimentos } from './repositorio.js';
import { Sincronizacao } from './sincronizacao.js';
import { novoId, estadoInicial } from './modelo.js';

const $ = seletor => document.querySelector(seletor);
const ficha = $('#ficha');
const conexao = new Conexao();
const vitais = ['frequenciaCardiaca', 'frequenciaRespiratoria', 'pressaoSistolica', 'pressaoDiastolica', 'saturacao', 'temperatura', 'glicemia'];
let sessao, banco, repositorio, sincronizacao, estado = estadoInicial();
let pessoaId = null, prontuarioId = null, atendimentoId = null, versoes = {};

function elemento(tag, texto, classe) {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}
function mensagem(texto, erro = false) {
  $('#aviso').textContent = texto;
  $('#aviso').hidden = !texto;
  $('#aviso').className = erro ? 'erro' : '';
}
function dataTexto(valor) { return valor ? new Date(valor).toLocaleString('pt-BR') : 'Ainda não sincronizado'; }
function dataCampo(valor = new Date().toISOString()) {
  const data = new Date(valor);
  return new Date(data.getTime() - data.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function selo(texto, classe = '') { return elemento('span', texto, `selo ${classe}`); }
function botao(texto, acao, classe = 'secundario') {
  const b = elemento('button', texto, classe); b.type = 'button';
  b.addEventListener('click', () => Promise.resolve().then(acao).catch(e => mensagem(e.message, true)));
  return b;
}
function campo(nome) { return ficha.elements.namedItem(nome); }
function abrirAba(nome) {
  document.querySelectorAll('[data-painel]').forEach(p => { p.hidden = p.dataset.painel !== nome; });
  document.querySelectorAll('[data-aba]').forEach(b => b.classList.toggle('ativo', b.dataset.aba === nome));
}
document.querySelectorAll('[data-aba]').forEach(b => b.addEventListener('click', () => abrirAba(b.dataset.aba)));

function atualizarRede() {
  $('#modo-offline').checked = conexao.simularOffline;
  $('#status-rede').textContent = conexao.online ? 'Online' : 'Offline';
  $('#status-rede').className = `selo ${conexao.online ? '' : 'offline'}`;
  $('#sincronizar').disabled = !conexao.online || Boolean(sincronizacao?.execucao);
  $('#atualizar-cadastros').disabled = !conexao.online || Boolean(sincronizacao?.execucao);
  $('#sair').disabled = Boolean(sincronizacao?.execucao);
  $('#orientacao-salvar').textContent = conexao.online
    ? 'O registro será salvo neste dispositivo e enviado ao servidor.'
    : 'Modo offline: o registro ficará neste dispositivo, pendente de envio.';
}

function preencherSelect(select, opcoes, primeira) {
  const valor = select.value;
  select.replaceChildren();
  if (primeira) { const opcao = elemento('option', primeira); opcao.value = ''; select.append(opcao); }
  for (const [id, texto] of opcoes) { const opcao = elemento('option', texto); opcao.value = id; select.append(opcao); }
  if ([...select.options].some(o => o.value === valor)) select.value = valor;
}
function preencherCores(valor = '') {
  const cores = campo('protocoloTriagem').value === 'START'
    ? ['VERMELHO', 'AMARELO', 'VERDE', 'PRETO'] : ['VERMELHO', 'LARANJA', 'AMARELO', 'VERDE', 'AZUL'];
  preencherSelect(campo('classificacao'), cores.map(c => [c, c[0] + c.slice(1).toLowerCase()]));
  if (cores.includes(valor)) campo('classificacao').value = valor;
}
campo('protocoloTriagem').addEventListener('change', () => preencherCores());

function carregarPessoa(id) {
  pessoaId = id || null;
  const pessoa = estado.pessoas.find(p => p.id === pessoaId);
  const prontuario = estado.prontuarios.find(p => p.pessoaId === pessoaId);
  prontuarioId = prontuario?.id ?? null;
  for (const nome of ['nome', 'documento', 'dataNascimento']) campo(nome).value = pessoa?.[nome] ?? '';
  for (const nome of ['alergias', 'historico']) campo(nome).value = prontuario?.[nome] ?? '';
  versoes.pessoa = pessoa?.versao;
  versoes.prontuario = prontuario?.versao;
}
$('#pessoa-existente').addEventListener('change', e => {
  if (atendimentoId) { novaFicha(); }
  carregarPessoa(e.target.value);
});

function novaFicha() {
  ficha.reset(); pessoaId = prontuarioId = atendimentoId = null; versoes = {};
  $('#pessoa-existente').value = '';
  $('#pessoa-existente').disabled = false;
  $('#titulo-ficha').textContent = 'Registrar atendimento';
  $('#medicamentos-atendimento').replaceChildren();
  campo('ocorridoEm').value = dataCampo();
  campo('dataNascimento').max = new Date().toLocaleDateString('en-CA');
  preencherCores('VERDE');
}
$('#nova-ficha').addEventListener('click', novaFicha);
$('#novo-na-lista').addEventListener('click', () => { novaFicha(); abrirAba('cadastro'); });

function medicamentoLinha(item = {}) {
  const linha = elemento('div', undefined, 'med-linha');
  for (const [nome, titulo, tipo] of [
    ['medicamentoId', 'Medicamento', 'select'], ['dose', 'Dose', 'number'],
    ['unidade', 'Unidade', 'text'], ['via', 'Via', 'text'], ['administradoEm', 'Data e hora', 'datetime-local']
  ]) {
    const label = elemento('label', titulo);
    const input = elemento(tipo === 'select' ? 'select' : 'input');
    input.dataset.campo = nome; input.required = true;
    if (tipo !== 'select') input.type = tipo;
    if (nome === 'dose') { input.min = '0.000001'; input.max = '999999999999.999999'; input.step = '0.000001'; }
    if (nome === 'unidade' || nome === 'via') input.maxLength = 40;
    if (tipo === 'select') preencherSelect(input, estado.medicamentos.filter(m => m.ativo || m.id === item.medicamentoId).map(m => [m.id, m.nome]), 'Selecione');
    input.value = nome === 'administradoEm' ? dataCampo(item[nome]) : item[nome] ?? '';
    label.append(input); linha.append(label);
  }
  linha.querySelector('select').addEventListener('change', e => {
    const medicamento = estado.medicamentos.find(m => m.id === e.target.value);
    linha.querySelector('[data-campo="unidade"]').value = medicamento?.unidade ?? '';
  });
  linha.append(botao('Remover', () => linha.remove()));
  $('#medicamentos-atendimento').append(linha);
}
$('#adicionar-medicamento').addEventListener('click', () => medicamentoLinha());

function editarAtendimento(id) {
  novaFicha();
  const atendimento = estado.atendimentos.find(a => a.id === id);
  const prontuario = estado.prontuarios.find(p => p.id === atendimento?.prontuarioId);
  if (!atendimento || !prontuario) throw new Error('Prontuário indisponível neste dispositivo. Atualize os cadastros.');
  carregarPessoa(prontuario.pessoaId);
  $('#pessoa-existente').value = pessoaId;
  $('#pessoa-existente').disabled = true;
  atendimentoId = id; versoes.atendimento = atendimento.versao;
  $('#titulo-ficha').textContent = 'Revisar atendimento';
  for (const nome of ['glasgow', 'protocoloTriagem', 'observacoes']) campo(nome).value = atendimento[nome] ?? '';
  preencherCores(atendimento.classificacao);
  campo('ocorridoEm').value = dataCampo(atendimento.ocorridoEm);
  for (const nome of vitais) campo(nome).value = atendimento.sinaisVitais?.[nome] ?? '';
  atendimento.medicamentos.forEach(medicamentoLinha);
  abrirAba('cadastro');
}

ficha.addEventListener('submit', async evento => {
  evento.preventDefault(); const salvar = ficha.querySelector('[type="submit"]'); salvar.disabled = true;
  try {
    const nome = campo('nome').value.trim();
    if (!nome) throw new Error('Informe o nome da pessoa.');
    const paciente = { id: pessoaId ?? novoId(), versao: versoes.pessoa, nome,
      documento: campo('documento').value.trim() || null, dataNascimento: campo('dataNascimento').value || null };
    const prontuario = { id: prontuarioId ?? novoId(), versao: versoes.prontuario, pessoaId: paciente.id,
      alergias: campo('alergias').value.trim(), historico: campo('historico').value.trim() };
    const sinais = Object.fromEntries(vitais.map(n => [n, campo(n).value === '' ? null : Number(campo(n).value)]));
    const medicamentos = [...$('#medicamentos-atendimento').children].map(linha => {
      const valores = Object.fromEntries([...linha.querySelectorAll('[data-campo]')].map(el => [el.dataset.campo, el.value]));
      return { ...valores, dose: Number(valores.dose), administradoEm: new Date(valores.administradoEm).toISOString() };
    });
    const atendimento = { id: atendimentoId ?? novoId(), versao: versoes.atendimento, prontuarioId: prontuario.id,
      ocorridoEm: new Date(campo('ocorridoEm').value).toISOString(),
      glasgow: campo('glasgow').value === '' ? null : Number(campo('glasgow').value),
      protocoloTriagem: campo('protocoloTriagem').value, classificacao: campo('classificacao').value,
      observacoes: campo('observacoes').value, sinaisVitais: vitais.every(n => sinais[n] === null) ? null : sinais, medicamentos };
    await repositorio.salvarFicha(paciente, prontuario, atendimento);
    await atualizar(); novaFicha(); abrirAba('registros');
    mensagem(conexao.online ? 'Atendimento salvo neste dispositivo. Enviando ao servidor…' : 'Atendimento salvo neste dispositivo. Ele será enviado quando o modo Online retornar.');
    if (conexao.online) await sincronizar();
  } catch (erro) { mensagem(erro.message, true); }
  finally { salvar.disabled = false; }
});

function renderAtendimentos() {
  const corpo = $('#lista-atendimentos'); corpo.replaceChildren();
  for (const atendimento of [...estado.atendimentos].sort((a, b) => b.ocorridoEm.localeCompare(a.ocorridoEm))) {
    const prontuario = estado.prontuarios.find(p => p.id === atendimento.prontuarioId);
    const pessoa = estado.pessoas.find(p => p.id === prontuario?.pessoaId);
    const relacionadas = estado.fila.filter(op => [atendimento.id, prontuario?.id, pessoa?.id].includes(op.id));
    const revisao = relacionadas.some(op => op.estado !== 'PENDENTE');
    const linha = elemento('tr');
    for (const texto of [pessoa?.nome ?? 'Pessoa ainda não recebida', dataTexto(atendimento.ocorridoEm), `${atendimento.protocoloTriagem} / ${atendimento.classificacao}`]) linha.append(elemento('td', texto));
    const status = elemento('td'); status.append(selo(revisao ? 'Revisar' : relacionadas.length ? 'Pendente' : 'Sincronizado', revisao ? 'erro' : relacionadas.length ? 'pendente' : ''));
    const acao = elemento('td'); acao.append(botao('Abrir ficha', () => editarAtendimento(atendimento.id)));
    linha.append(status, acao); corpo.append(linha);
  }
  $('#sem-atendimentos').hidden = estado.atendimentos.length > 0;
}

function renderCadastros() {
  preencherSelect($('#pessoa-existente'), [...estado.pessoas].sort((a, b) => a.nome.localeCompare(b.nome)).map(p => [p.id, p.nome]), 'Cadastrar nova pessoa');
  const corpo = $('#lista-medicamentos'); corpo.replaceChildren();
  for (const med of estado.medicamentos) {
    const linha = elemento('tr');
    for (const texto of [med.nome, med.apresentacao, med.unidade, med.ativo ? 'Ativo' : 'Inativo']) linha.append(elemento('td', texto));
    corpo.append(linha);
  }
  $('#sem-medicamentos').hidden = estado.medicamentos.length > 0;
  const regras = $('#lista-regras'); regras.replaceChildren();
  for (const regra of estado.regras.filter(r => r.ativo)) {
    const artigo = elemento('article', undefined, 'regra'); artigo.append(elemento('h3', regra.codigo), elemento('p', regra.descricao)); regras.append(artigo);
  }
  if (!regras.children.length) regras.append(elemento('p', 'Nenhuma regra de apoio recebida.', 'ajuda'));
}

const rotulos = { nome: 'Nome', documento: 'Documento', dataNascimento: 'Nascimento', alergias: 'Alergias', historico: 'Histórico',
  ocorridoEm: 'Data e hora', glasgow: 'Glasgow', protocoloTriagem: 'Protocolo', classificacao: 'Classificação', observacoes: 'Observações', sinaisVitais: 'Sinais vitais', medicamentos: 'Medicamentos' };
function valorTexto(valor, nome) {
  if (valor == null) return 'Não informado';
  if (nome === 'ocorridoEm') return dataTexto(valor);
  if (nome === 'sinaisVitais') {
    const descricoes = { frequenciaCardiaca: 'Frequência cardíaca', frequenciaRespiratoria: 'Frequência respiratória', pressaoSistolica: 'Pressão sistólica', pressaoDiastolica: 'Pressão diastólica', saturacao: 'Saturação', temperatura: 'Temperatura', glicemia: 'Glicemia' };
    return Object.entries(descricoes).filter(([chave]) => valor[chave] != null).map(([chave, texto]) => `${texto}: ${valor[chave]}`).join('\n') || 'Não informado';
  }
  if (nome === 'medicamentos') return valor.map(m => {
    const medicamento = m.medicamento ?? estado.medicamentos.find(cadastro => cadastro.id === m.medicamentoId);
    return `${medicamento?.nome ?? 'Medicamento não recebido'}: ${m.dose} ${m.unidade} · ${m.via}\n${dataTexto(m.administradoEm)}`;
  }).join('\n\n') || 'Nenhum medicamento';
  return typeof valor === 'object' ? 'Consulte a ficha do registro' : String(valor);
}
function comparacao(op) {
  const tabela = elemento('table', undefined, 'comparacao');
  const cab = elemento('tr'); ['Campo', 'Meus dados', 'Servidor'].forEach(t => cab.append(elemento('th', t))); tabela.append(cab);
  for (const [campo, rotulo] of Object.entries(rotulos)) {
    if (!(campo in op.dados)) continue;
    const linha = elemento('tr');
    [rotulo, valorTexto(op.dados[campo], campo), valorTexto(op.registroServidor?.[campo], campo)].forEach(t => linha.append(elemento('td', t)));
    tabela.append(linha);
  }
  return tabela;
}
function renderFila() {
  const fila = $('#fila-operacoes'); fila.replaceChildren();
  const pendentes = new Set(estado.fila.map(op => op.operacaoId));
  for (const op of estado.fila) {
    const cartao = elemento('article', undefined, 'cartao operacao');
    const titulo = elemento('div', undefined, 'titulo');
    const nomes = { PESSOA: 'Pessoa', PRONTUARIO: 'Prontuário', ATENDIMENTO: 'Atendimento' };
    const bloqueada = op.estado === 'PENDENTE' && op.dependencias.some(id => pendentes.has(id));
    titulo.append(elemento('h2', `${nomes[op.tipo]} · ${op.acao === 'CRIAR' ? 'Cadastro' : 'Alteração'}`), selo(op.estado === 'CONFLITO' ? 'Conflito' : op.estado === 'ERRO' ? 'Revisar' : bloqueada ? 'Aguardando etapa anterior' : 'Pendente', op.estado === 'PENDENTE' ? 'pendente' : 'erro'));
    cartao.append(titulo, elemento('p', `Salvo em ${dataTexto(op.criadoEm)}`, 'detalhe'));
    if (op.erro) cartao.append(elemento('p', op.erro, 'erro-texto'));
    if (op.estado === 'CONFLITO' && op.acao === 'ATUALIZAR' && op.registroServidor) {
      const envoltorio = elemento('div', undefined, 'tabela'); envoltorio.append(comparacao(op)); cartao.append(envoltorio);
      const acoes = elemento('div', undefined, 'acoes');
      acoes.append(botao('Reenviar meus dados após revisão', async () => {
        await sincronizacao.revisar(op.operacaoId, true); await atualizar(); await sincronizar();
      }, ''), botao('Usar os dados do servidor', async () => {
        if (!window.confirm('Usar a versão do servidor e abandonar as alterações locais deste registro? Os demais registros serão mantidos.')) return;
        await sincronizacao.revisar(op.operacaoId, false); await atualizar(); await sincronizar();
      })); cartao.append(acoes);
    } else if (op.estado === 'ERRO') cartao.append(botao('Tentar novamente', async () => {
      await banco.alterar(atual => { const item = atual.fila.find(o => o.operacaoId === op.operacaoId); if (item) item.estado = 'PENDENTE'; });
      await sincronizar();
    }));
    fila.append(cartao);
  }
  $('#fila-vazia').hidden = estado.fila.length > 0;
  $('#logs-pendentes').textContent = `${estado.logs.length} evento(s) local(is) aguardando confirmação de envio.`;
}

async function atualizar(texto) {
  if (texto) $('#resumo-sync').textContent = texto;
  if (!banco) return;
  estado = await banco.ler();
  $('#total-atendimentos').textContent = estado.atendimentos.length;
  $('#total-pendentes').textContent = estado.fila.length;
  $('#total-revisoes').textContent = estado.fila.filter(op => op.estado !== 'PENDENTE').length;
  $('#ultima-atualizacao').textContent = dataTexto(estado.ultimoSync);
  renderAtendimentos(); renderCadastros(); renderFila(); atualizarRede();
}
async function sincronizar() {
  if (!sincronizacao || !conexao.online) return;
  try {
    const tarefa = sincronizacao.executar(); atualizarRede(); await tarefa;
    await atualizar();
    const texto = estado.fila.length ? `Dados atualizados. Há ${estado.fila.length} operação(ões) pendente(s); consulte Sincronização.` : 'Dados atualizados. Todas as operações locais foram sincronizadas.';
    $('#resumo-sync').textContent = texto; mensagem(texto);
  } catch (erro) {
    mensagem(erro.message, true); $('#resumo-sync').textContent = erro.message;
    if (erro.status === 401) $('#renovar').hidden = false;
  } finally { atualizarRede(); }
}
$('#sincronizar').addEventListener('click', sincronizar);
$('#atualizar-cadastros').addEventListener('click', sincronizar);
$('#modo-offline').addEventListener('change', e => conexao.alterarSimulacao(e.target.checked));
conexao.assinar(async online => {
  atualizarRede();
  if (!repositorio) return;
  try {
    await repositorio.registrarAcao(online ? 'REDE_ONLINE' : 'REDE_OFFLINE', conexao.simularOffline ? 'Simulador de conectividade' : 'Estado da conexão do dispositivo');
    await atualizar();
    if (online) await sincronizar();
    else mensagem('Modo offline. Você pode continuar registrando os atendimentos neste dispositivo.');
  } catch (erro) { mensagem(erro.message, true); }
});

async function iniciarSessao(novaSessao, restaurar = false) {
  const anterior = sessao?.profissional.id;
  banco?.fechar();
  sessao = novaSessao;
  const sessaoAtual = novaSessao;
  banco = await new BancoLocal(sessao.profissional.id).abrir();
  repositorio = new RepositorioAtendimentos(banco);
  sincronizacao = new Sincronizacao(banco, new ApiRemota(conexao, () => sessaoAtual), conexao, atualizar);
  sessionStorage.setItem('mf-sessao', JSON.stringify(sessao));
  $('#acesso').hidden = true; $('#cliente').hidden = false; $('#sair').hidden = false; $('#renovar').hidden = true;
  $('#profissional').textContent = `${sessao.profissional.nome} · ${sessao.profissional.credencial}`;
  await atualizar();
  if (!restaurar && anterior !== sessao.profissional.id) novaFicha();
  if (restaurar) novaFicha();
  await sincronizar();
}
$('#login').addEventListener('submit', async evento => {
  evento.preventDefault(); const form = evento.currentTarget; const enviar = form.querySelector('button'); enviar.disabled = true;
  try {
    const resposta = await new ApiRemota(conexao, () => null).pedir('/auth/login', { metodo: 'POST', publico: true,
      dados: { credencial: form.elements.credencial.value.trim(), senha: form.elements.senha.value } });
    form.elements.senha.value = '';
    await iniciarSessao(resposta);
  } catch (erro) { mensagem(erro.message, true); }
  finally { enviar.disabled = false; }
});
$('#renovar').addEventListener('click', () => {
  if (sincronizacao?.execucao) return;
  $('#acesso').hidden = false; $('#cliente').hidden = true;
  $('#login').elements.credencial.value = sessao.profissional.credencial;
});
$('#sair').addEventListener('click', () => {
  if (sincronizacao?.execucao) return;
  banco?.fechar(); banco = repositorio = sincronizacao = sessao = null;
  sessionStorage.removeItem('mf-sessao');
  $('#acesso').hidden = false; $('#cliente').hidden = true; $('#sair').hidden = true; $('#renovar').hidden = true;
  $('#profissional').textContent = '';
  mensagem('Sessão encerrada. Os registros locais e pendências permanecem guardados para o mesmo profissional.');
});

atualizarRede(); preencherCores('VERDE'); novaFicha();
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    $('#estado-offline').textContent = 'Interface disponível offline neste navegador.';
  }).catch(() => { $('#estado-offline').textContent = 'A interface offline não pôde ser preparada. Abra online novamente antes da demonstração.'; });
} else $('#estado-offline').textContent = 'Para reabrir a interface offline, utilize HTTPS ou o acesso local pelo túnel SSH.';
try {
  const salva = JSON.parse(sessionStorage.getItem('mf-sessao') ?? 'null');
  if (salva?.profissional?.id && salva?.token) await iniciarSessao(salva, true);
} catch (erro) { mensagem(erro.message, true); }
