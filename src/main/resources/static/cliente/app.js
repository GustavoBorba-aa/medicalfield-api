import { BancoLocal } from './banco.js?v=20261130.3';
import { ApiRemota } from './api.js?v=20261130.3';
import { Conexao } from './conexao.js?v=20261130.3';
import { RepositorioAtendimentos } from './repositorio.js?v=20261130.3';
import { Sincronizacao } from './sincronizacao.js?v=20261130.3';
import { novoId, estadoInicial, fichaDaPendencia } from './modelo.js?v=20261130.3';
import { SincronizacaoAutomatica } from './reconexao.js?v=20261130.3';
import { validarDose, errosDasDoses, errosDaPendencia } from './validacao.js?v=20261130.3';
import { AcessoLocal } from './acesso.js?v=20261130.3';
import { SeletorMedicamento } from './seletor-medicamento.js?v=20261130.3';
import { CatalogoMedicamentos } from './catalogo-medicamentos.js?v=20261130.3';
import { PainelAuditoria } from './auditoria.js?v=20261130.3';

const $ = seletor => document.querySelector(seletor);
const ficha = $('#ficha');
const conexao = new Conexao();
const acessoLocal = new AcessoLocal();
const seletoresMedicamentos = new WeakMap();
const vitais = ['frequenciaCardiaca', 'frequenciaRespiratoria', 'pressaoSistolica', 'pressaoDiastolica', 'saturacao', 'temperatura', 'glicemia'];
let sessao, banco, repositorio, sincronizacao, automatica, estado = estadoInicial();
let pessoaId = null, prontuarioId = null, atendimentoId = null, versoes = {};
let fichaAlterada = false, errosServidor = [], registroServiceWorker, atualizacaoSolicitada = false;
let cadastroMedicamentoEmCurso = false, idNovoMedicamento = null, selecionarNovoMedicamento = false;
let modoMedicamento = 'cadastro', medicamentoParaInativar = null;
let painelAuditoria;
const VIAS = [
  ['ORAL', 'Oral'], ['SUBLINGUAL', 'Sublingual'], ['INTRAVENOSA', 'Intravenosa'],
  ['INTRAMUSCULAR', 'Intramuscular'], ['SUBCUTANEA', 'Subcutânea'], ['INALATORIA', 'Inalatória'],
  ['INTRANASAL', 'Intranasal'], ['TOPICA', 'Tópica'], ['RETAL', 'Retal'], ['INTRAOSSEA', 'Intraóssea']
];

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
  if (nome === 'auditoria' && !sessao?.profissional.administrador) return;
  document.querySelectorAll('[data-painel]').forEach(p => { p.hidden = p.dataset.painel !== nome; });
  document.querySelectorAll('[data-aba]').forEach(b => b.classList.toggle('ativo', b.dataset.aba === nome));
  $('.abas').scrollIntoView({ block: 'start' });
  if (nome === 'auditoria') painelAuditoria?.abrir();
}

function caminhoCampo(input) {
  if (input.dataset.caminho) return input.dataset.caminho;
  return vitais.includes(input.name) ? `sinaisVitais.${input.name}` : input.name;
}
function inputDoCampo(caminho) {
  const inputs = [...ficha.querySelectorAll('input,select,textarea')].filter(input => input.type !== 'hidden' && caminhoCampo(input) === caminho);
  return inputs.find(input => input.hasAttribute('data-via-personalizada') && !input.disabled) ?? inputs[0];
}
function irAoCampo(caminho) {
  const input = inputDoCampo(caminho);
  if (input) { input.scrollIntoView({ block: 'center' }); input.focus({ preventScroll: true }); }
}
function rotuloCampo(input) {
  const label = input.closest('label') ?? input.labels?.[0];
  const texto = label?.firstChild?.textContent.trim() || input.name || 'Campo';
  const med = /^medicamentos\[(\d+)\]/.exec(caminhoCampo(input));
  return med ? `Medicamento ${Number(med[1]) + 1} — ${texto}` : texto;
}
function errosDoFormulario() {
  const erros = [];
  for (const input of ficha.querySelectorAll('input,select,textarea')) {
    if (input.disabled || input.dataset.campo === 'dose' || !input.willValidate || input.validity.valid) continue;
    const v = input.validity;
    const texto = v.valueMissing ? 'Preencha este campo.' : v.customError ? input.validationMessage : v.rangeUnderflow ? `O mínimo permitido é ${input.min}.`
      : v.rangeOverflow ? `O máximo permitido é ${input.max}.` : v.stepMismatch ? (input.step === '1' ? 'Informe um número inteiro.' : 'Use até 2 casas decimais.')
      : v.tooLong ? `Use até ${input.maxLength} caracteres.` : 'Confira o valor informado.';
    erros.push({ campo: caminhoCampo(input), rotulo: rotuloCampo(input), mensagem: texto });
  }
  if (!campo('nome').value.trim() && !erros.some(e => e.campo === 'nome')) erros.push({ campo: 'nome', rotulo: 'Nome', mensagem: 'Informe o nome da pessoa.' });
  const medicamentos = [...$('#medicamentos-atendimento').children].map(linha => ({
    dose: linha.querySelector('[data-campo="dose"]').value, medicamentoId: linha.querySelector('[data-campo="medicamentoId"]').value
  }));
  erros.push(...errosDasDoses({ medicamentos }, estado.medicamentos));
  return erros;
}
function mostrarErrosFicha(erros, focar = false) {
  ficha.querySelectorAll('.erro-campo').forEach(el => el.remove());
  ficha.querySelectorAll('[aria-invalid]').forEach(input => { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); });
  const lista = $('#lista-erros-ficha'); lista.replaceChildren();
  for (const [indice, erro] of erros.entries()) {
    const input = inputDoCampo(erro.campo);
    const texto = `${erro.rotulo}${erro.valor !== undefined ? ' (valor: ' + erro.valor + ')' : ''}: ${erro.mensagem}`;
    const li = elemento('li');
    li.append(input ? botao(texto, () => irAoCampo(erro.campo), 'link-erro') : elemento('span', texto)); lista.append(li);
    if (input) {
      input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', `erro-campo-${indice}`);
      const ajuda = elemento('small', erro.mensagem, 'erro-campo'); ajuda.id = `erro-campo-${indice}`;
      (input.closest('label') ?? input.labels?.[0] ?? input.parentElement).append(ajuda);
    }
  }
  $('#erros-ficha').hidden = !erros.length;
  if (focar && erros.length) {
    $('#erros-ficha').scrollIntoView({ block: 'start' }); $('#erros-ficha').focus({ preventScroll: true });
  }
}
function revalidarFicha(focar = false) {
  const erros = errosDoFormulario();
  for (const erro of errosServidor) if (!erros.some(e => e.campo === erro.campo)) erros.push(erro);
  mostrarErrosFicha(erros, focar);
  return erros;
}
function atualizarBotaoVersao() {
  $('#atualizar-app').disabled = fichaAlterada || cadastroMedicamentoEmCurso;
  $('#texto-atualizacao').textContent = cadastroMedicamentoEmCurso ? 'Conclua o cadastro do medicamento antes de atualizar o aplicativo.' : fichaAlterada ? 'Há uma atualização disponível. Salve a ficha antes de atualizar o aplicativo.' : 'Há uma atualização do aplicativo disponível. Seus registros locais serão mantidos.';
}
ficha.addEventListener('input', evento => {
  fichaAlterada = true; atualizarBotaoVersao();
  errosServidor = errosServidor.filter(e => e.campo && e.campo !== caminhoCampo(evento.target));
  if (!$('#erros-ficha').hidden) revalidarFicha();
});
document.querySelectorAll('[data-aba]').forEach(b => b.addEventListener('click', () => abrirAba(b.dataset.aba)));

function atualizarRede() {
  painelAuditoria?.atualizarRede();
  $('#modo-offline').checked = conexao.simularOffline;
  $('#status-rede').textContent = conexao.descricao;
  $('#status-rede').className = `selo ${conexao.online && conexao.servidorDisponivel ? '' : 'offline'}`;
  $('#sincronizar').disabled = !conexao.online || Boolean(sincronizacao?.execucao);
  $('#atualizar-cadastros').disabled = !conexao.online || Boolean(sincronizacao?.execucao);
  $('#sair').disabled = Boolean(sincronizacao?.execucao) || cadastroMedicamentoEmCurso;
  $('#renovar').disabled = cadastroMedicamentoEmCurso;
  $('#form-medicamento').querySelector('[type="submit"]').disabled = !conexao.online || cadastroMedicamentoEmCurso;
  $('#cancelar-medicamento').disabled = cadastroMedicamentoEmCurso;
  $('#confirmar-inativacao-medicamento').disabled = !conexao.online || cadastroMedicamentoEmCurso;
  $('#cancelar-inativacao-medicamento').disabled = cadastroMedicamentoEmCurso;
  $('#lista-medicamentos').querySelectorAll('button').forEach(b => { b.disabled = !conexao.online || cadastroMedicamentoEmCurso; });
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
  errosServidor = []; fichaAlterada = false; mostrarErrosFicha([]); atualizarBotaoVersao();
  ficha.reset(); pessoaId = prontuarioId = atendimentoId = null; versoes = {};
  $('#pessoa-existente').value = '';
  $('#pessoa-existente').disabled = false;
  $('#titulo-ficha').textContent = 'Registrar atendimento';
  $('[data-aba="cadastro"]').textContent = 'Novo atendimento';
  ficha.querySelector('[type="submit"]').textContent = 'Salvar atendimento';
  $('#medicamentos-atendimento').replaceChildren();
  campo('ocorridoEm').value = dataCampo();
  campo('dataNascimento').max = new Date().toLocaleDateString('en-CA');
  preencherCores('VERDE');
}
$('#nova-ficha').addEventListener('click', novaFicha);
$('#novo-na-lista').addEventListener('click', () => { novaFicha(); abrirAba('cadastro'); });

function atualizarEscolhaMedicamento(linha) {
  seletoresMedicamentos.get(linha)?.atualizar();
  const med = estado.medicamentos.find(m => m.id === linha.querySelector('[data-campo="medicamentoId"]').value);
  const numero = [...$('#medicamentos-atendimento').children].indexOf(linha) + 1;
  linha.querySelector('.med-titulo').textContent = `Medicamento ${numero}${med ? ' · ' + med.nome : ''}`;
}

function medicamentoLinha(item = {}) {
  const linha = elemento('div', undefined, 'med-linha');
  const indice = $('#medicamentos-atendimento').children.length;
  const medicamentoAtual = estado.medicamentos.find(m => m.id === item.medicamentoId);
  linha.append(elemento('h3', `Medicamento ${indice + 1}${medicamentoAtual ? ' · ' + medicamentoAtual.nome : ''}`, 'med-titulo'));
  for (const [nome, titulo, tipo] of [
    ['medicamentoId', 'Medicamento', 'select'], ['dose', 'Dose', 'text'],
    ['unidade', 'Unidade', 'text'], ['via', 'Via', 'select'], ['administradoEm', 'Data e hora', 'datetime-local']
  ]) {
    if (nome === 'medicamentoId') {
      const seletor = new SeletorMedicamento(() => estado.medicamentos, item.medicamentoId);
      seletor.input.dataset.caminho = seletor.campoId.dataset.caminho = `medicamentos[${indice}].medicamentoId`;
      seletoresMedicamentos.set(linha, seletor); linha.append(seletor.elemento);
      continue;
    }
    const label = elemento('label', titulo);
    const input = elemento(tipo === 'select' ? 'select' : 'input');
    input.dataset.campo = nome; input.required = true;
    input.dataset.caminho = `medicamentos[${indice}].${nome}`;
    if (tipo !== 'select') input.type = tipo;
    if (nome === 'dose') { input.inputMode = 'decimal'; input.maxLength = 64; input.placeholder = 'Informe a dose'; input.autocomplete = 'off'; }
    if (nome === 'unidade') input.maxLength = 30;
    if (nome === 'via') {
      const opcoes = [...VIAS];
      if (item.via && !opcoes.some(([valor]) => valor === item.via)) opcoes.push([item.via, item.via + ' (registrada anteriormente)']);
      preencherSelect(input, [...opcoes, ['__OUTRA__', 'Outra via…']], 'Selecione a via');
    }
    input.value = nome === 'administradoEm' ? dataCampo(item[nome]) : item[nome] ?? '';
    label.append(input);
    if (nome === 'dose') label.append(elemento('small', 'Até 12 algarismos inteiros e 6 casas decimais.', 'ajuda'));
    if (nome === 'via') {
      const grupo = elemento('div', undefined, 'campo-via');
      const outraLabel = elemento('label', 'Informe a outra via'); outraLabel.hidden = true;
      const outra = elemento('input'); outra.type = 'text'; outra.maxLength = 50; outra.disabled = true;
      outra.dataset.viaPersonalizada = ''; outra.dataset.caminho = `medicamentos[${indice}].via`;
      outraLabel.append(outra); grupo.append(label, outraLabel); linha.append(grupo);
      input.addEventListener('change', () => {
        const personalizada = input.value === '__OUTRA__';
        outraLabel.hidden = !personalizada; outra.disabled = !personalizada; outra.required = personalizada;
        if (personalizada) outra.focus();
      });
    } else linha.append(label);
  }
  linha.querySelector('[data-campo="medicamentoId"]').addEventListener('change', e => {
    const medicamento = estado.medicamentos.find(m => m.id === e.target.value);
    linha.querySelector('[data-campo="unidade"]').value = medicamento?.unidade ?? '';
    const n = [...$('#medicamentos-atendimento').children].indexOf(linha) + 1;
    linha.querySelector('.med-titulo').textContent = `Medicamento ${n}${medicamento ? ' · ' + medicamento.nome : ''}`;
  });
  linha.append(botao('Remover', () => {
    linha.remove(); fichaAlterada = true; atualizarBotaoVersao();
    [...$('#medicamentos-atendimento').children].forEach((med, n) => {
      med.querySelector('.med-titulo').textContent = `Medicamento ${n + 1}`;
      med.querySelectorAll('[data-campo], [data-via-personalizada], [data-campo-visual]').forEach(input => { input.dataset.caminho = `medicamentos[${n}].${input.dataset.campo ?? input.dataset.campoVisual ?? 'via'}`; });
    });
    errosServidor = errosServidor.filter(e => !e.campo?.startsWith('medicamentos['));
    revalidarFicha();
  }));
  $('#medicamentos-atendimento').append(linha);
  atualizarEscolhaMedicamento(linha);
}
$('#adicionar-medicamento').addEventListener('click', () => { medicamentoLinha(); fichaAlterada = true; atualizarBotaoVersao(); });

const dialogoMedicamento = $('#cadastro-medicamento');
const formularioMedicamento = $('#form-medicamento');
function abrirCadastroMedicamento(medicamento = null, selecionar = false) {
  if (!sessao?.profissional.administrador) return;
  selecionarNovoMedicamento = selecionar;
  if (medicamento || modoMedicamento !== 'cadastro') idNovoMedicamento = null;
  modoMedicamento = medicamento ? 'editar' : 'cadastro';
  if (!idNovoMedicamento) { formularioMedicamento.reset(); idNovoMedicamento = novoId(); }
  if (medicamento) {
    idNovoMedicamento = medicamento.id;
    for (const nome of ['nome', 'apresentacao', 'unidade']) formularioMedicamento.elements[nome].value = medicamento[nome];
    formularioMedicamento.elements.ativo.checked = medicamento.ativo;
  }
  formularioMedicamento.querySelectorAll('input').forEach(input => input.setCustomValidity(''));
  $('#titulo-cadastro-medicamento').textContent = medicamento ? 'Editar medicamento' : 'Cadastrar novo medicamento';
  $('#ajuda-cadastro-medicamento').textContent = medicamento
    ? 'Corrija o nome, a apresentação ou a unidade. A opção Ativo no catálogo permite usar o item nas novas seleções. É necessário acesso administrativo e conexão.'
    : 'O medicamento será salvo no catálogo do servidor e ficará disponível para seleção nas fichas. É necessário acesso administrativo e conexão.';
  $('#situacao-medicamento').hidden = !medicamento;
  formularioMedicamento.querySelector('[type="submit"]').textContent = medicamento ? 'Salvar alterações' : 'Salvar medicamento';
  $('#erro-cadastro-medicamento').hidden = conexao.online;
  $('#erro-cadastro-medicamento').textContent = 'Conecte-se à internet para alterar o catálogo. Você pode continuar usando os itens já recebidos offline.';
  atualizarRede(); dialogoMedicamento.showModal();
}
document.querySelectorAll('[data-cadastro-medicamento]').forEach(b => b.addEventListener('click', () =>
  abrirCadastroMedicamento(null, Boolean(b.closest('[data-painel="cadastro"]')))));
$('#cancelar-medicamento').addEventListener('click', () => dialogoMedicamento.close());
dialogoMedicamento.addEventListener('cancel', evento => { if (cadastroMedicamentoEmCurso) evento.preventDefault(); });
formularioMedicamento.addEventListener('input', evento => evento.target.setCustomValidity(''));
formularioMedicamento.addEventListener('submit', async evento => {
  evento.preventDefault();
  if (cadastroMedicamentoEmCurso) return;
  for (const input of formularioMedicamento.querySelectorAll('input:not([type="checkbox"])')) {
    input.value = input.value.trim();
    input.setCustomValidity(input.value ? '' : 'Preencha este campo.');
  }
  if (!formularioMedicamento.reportValidity()) return;
  const enviar = formularioMedicamento.querySelector('[type="submit"]');
  const editando = modoMedicamento === 'editar';
  cadastroMedicamentoEmCurso = true; atualizarRede(); atualizarBotaoVersao();
  enviar.textContent = 'Salvando…'; $('#erro-cadastro-medicamento').hidden = true;
  try {
    const dados = Object.fromEntries(new FormData(formularioMedicamento)); dados.id = idNovoMedicamento;
    dados.ativo = formularioMedicamento.elements.ativo.checked;
    const catalogo = new CatalogoMedicamentos(banco, new ApiRemota(conexao, () => sessao), conexao, sessao.profissional);
    const medicamento = await (editando ? catalogo.editar(dados) : catalogo.cadastrar(dados));
    await atualizar();
    dialogoMedicamento.close(); idNovoMedicamento = null; formularioMedicamento.reset();
    if (selecionarNovoMedicamento) {
      let linha = [...$('#medicamentos-atendimento').children].find(el => !el.querySelector('[data-campo="medicamentoId"]').value);
      if (!linha) { medicamentoLinha(); linha = $('#medicamentos-atendimento').lastElementChild; }
      seletoresMedicamentos.get(linha).escolher(medicamento);
      fichaAlterada = true;
    }
    mensagem(editando ? `${medicamento.nome} atualizado.${medicamento.ativo ? ' Disponível para novas seleções.' : ' Inativo para novas seleções.'}`
      : `${medicamento.nome} cadastrado.${selecionarNovoMedicamento ? ' Informe os dados da administração na ficha.' : ' Já está disponível para seleção nos atendimentos.'}`);
  } catch (erro) {
    $('#erro-cadastro-medicamento').textContent = erro.message; $('#erro-cadastro-medicamento').hidden = false;
    if (erro.status === 401 || erro.status === 403) $('#renovar').hidden = false;
  } finally {
    cadastroMedicamentoEmCurso = false; enviar.textContent = editando ? 'Salvar alterações' : 'Salvar medicamento'; atualizarRede(); atualizarBotaoVersao();
  }
});

function abrirInativacaoMedicamento(medicamento) {
  if (!sessao?.profissional.administrador) return;
  medicamentoParaInativar = medicamento.id;
  $('#nome-inativacao-medicamento').textContent = medicamento.nome;
  $('#erro-inativacao-medicamento').hidden = true;
  atualizarRede(); $('#inativacao-medicamento').showModal();
}
$('#cancelar-inativacao-medicamento').addEventListener('click', () => $('#inativacao-medicamento').close());
$('#inativacao-medicamento').addEventListener('cancel', evento => { if (cadastroMedicamentoEmCurso) evento.preventDefault(); });
$('#confirmar-inativacao-medicamento').addEventListener('click', async () => {
  if (cadastroMedicamentoEmCurso || !medicamentoParaInativar) return;
  cadastroMedicamentoEmCurso = true; atualizarRede(); atualizarBotaoVersao();
  $('#erro-inativacao-medicamento').hidden = true;
  try {
    const catalogo = new CatalogoMedicamentos(banco, new ApiRemota(conexao, () => sessao), conexao, sessao.profissional);
    const medicamento = await catalogo.inativar(medicamentoParaInativar);
    await atualizar(); $('#inativacao-medicamento').close();
    mensagem(`${medicamento.nome} inativado para novas seleções. Os atendimentos registrados foram mantidos.`);
  } catch (erro) {
    $('#erro-inativacao-medicamento').textContent = erro.message; $('#erro-inativacao-medicamento').hidden = false;
    if (erro.status === 401 || erro.status === 403) $('#renovar').hidden = false;
  } finally { cadastroMedicamentoEmCurso = false; atualizarRede(); atualizarBotaoVersao(); }
});

function editarAtendimento(id) {
  novaFicha();
  mensagem('');
  const atendimento = estado.atendimentos.find(a => a.id === id);
  const prontuario = estado.prontuarios.find(p => p.id === atendimento?.prontuarioId);
  if (!atendimento || !prontuario) throw new Error('Prontuário indisponível neste dispositivo. Atualize os cadastros.');
  carregarPessoa(prontuario.pessoaId);
  $('#pessoa-existente').value = pessoaId;
  $('#pessoa-existente').disabled = true;
  atendimentoId = id; versoes.atendimento = atendimento.versao;
  $('#titulo-ficha').textContent = 'Revisar atendimento';
  $('[data-aba="cadastro"]').textContent = 'Revisar atendimento';
  ficha.querySelector('[type="submit"]').textContent = 'Salvar correções';
  for (const nome of ['glasgow', 'protocoloTriagem', 'observacoes']) campo(nome).value = atendimento[nome] ?? '';
  preencherCores(atendimento.classificacao);
  campo('ocorridoEm').value = dataCampo(atendimento.ocorridoEm);
  for (const nome of vitais) campo(nome).value = atendimento.sinaisVitais?.[nome] ?? '';
  atendimento.medicamentos.forEach(medicamentoLinha);
  abrirAba('cadastro');
  const pendencias = estado.fila.filter(op => op.estado === 'ERRO' && [atendimento.id, prontuario.id, pessoaId].includes(op.id));
  errosServidor = pendencias.flatMap(op => errosDaPendencia(op, estado.medicamentos));
  if (pendencias.length) revalidarFicha(true);
}

ficha.addEventListener('submit', async evento => {
  evento.preventDefault(); const salvar = ficha.querySelector('[type="submit"]'); salvar.disabled = true;
  try {
    if (revalidarFicha(true).length) return;
    const nome = campo('nome').value.trim();
    if (!nome) throw new Error('Informe o nome da pessoa.');
    const paciente = { id: pessoaId ?? novoId(), versao: versoes.pessoa, nome,
      documento: campo('documento').value.trim() || null, dataNascimento: campo('dataNascimento').value || null };
    const prontuario = { id: prontuarioId ?? novoId(), versao: versoes.prontuario, pessoaId: paciente.id,
      alergias: campo('alergias').value.trim(), historico: campo('historico').value.trim() };
    const sinais = Object.fromEntries(vitais.map(n => [n, campo(n).value === '' ? null : Number(campo(n).value)]));
    const medicamentos = [...$('#medicamentos-atendimento').children].map(linha => {
      const valores = Object.fromEntries([...linha.querySelectorAll('[data-campo]')].map(el => [el.dataset.campo, el.value]));
      return { ...valores, via: valores.via === '__OUTRA__' ? linha.querySelector('[data-via-personalizada]').value.trim() : valores.via, dose: validarDose(valores.dose).valor, administradoEm: new Date(valores.administradoEm).toISOString() };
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
    const acao = elemento('td'), acoes = elemento('div', undefined, 'acoes-linha');
    acoes.append(botao('Abrir ficha', () => editarAtendimento(atendimento.id)));
    if (revisao) acoes.append(botao('Ver motivo', () => verMotivo(relacionadas.find(op => op.estado !== 'PENDENTE').operacaoId)));
    acao.append(acoes);
    linha.append(status, acao); corpo.append(linha);
  }
  $('#sem-atendimentos').hidden = estado.atendimentos.length > 0;
}

function renderCadastros() {
  preencherSelect($('#pessoa-existente'), [...estado.pessoas].sort((a, b) => a.nome.localeCompare(b.nome)).map(p => [p.id, p.nome]), 'Cadastrar nova pessoa');
  const corpo = $('#lista-medicamentos'); corpo.replaceChildren();
  $('#acoes-catalogo-medicamentos').hidden = !sessao?.profissional.administrador;
  for (const med of [...estado.medicamentos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))) {
    const linha = elemento('tr'); linha.dataset.medicamentoId = med.id;
    for (const texto of [med.nome, med.apresentacao, med.unidade, med.ativo ? 'Ativo' : 'Inativo']) linha.append(elemento('td', texto));
    if (sessao?.profissional.administrador) {
      const td = elemento('td'), acoes = elemento('div', undefined, 'acoes-linha');
      acoes.append(botao('Editar', () => abrirCadastroMedicamento(med)));
      if (med.ativo) acoes.append(botao('Inativar', () => abrirInativacaoMedicamento(med)));
      td.append(acoes); linha.append(td);
    }
    corpo.append(linha);
  }
  $('#sem-medicamentos').hidden = estado.medicamentos.length > 0;
  const ativos = estado.medicamentos.filter(m => m.ativo);
  $('#adicionar-medicamento').disabled = !ativos.length;
  $('#orientacao-medicamentos').hidden = Boolean(ativos.length);
  $('#orientacao-medicamentos').textContent = 'Nenhum medicamento ativo recebido. Abra Medicamentos e regras e use Atualizar cadastros enquanto estiver online.';
  for (const linha of $('#medicamentos-atendimento').querySelectorAll('.med-linha')) atualizarEscolhaMedicamento(linha);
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
    cartao.id = `operacao-${op.operacaoId}`; cartao.tabIndex = -1;
    const titulo = elemento('div', undefined, 'titulo');
    const nomes = { PESSOA: 'Pessoa', PRONTUARIO: 'Prontuário', ATENDIMENTO: 'Atendimento' };
    const bloqueada = op.estado === 'PENDENTE' && op.dependencias.some(id => pendentes.has(id));
    titulo.append(elemento('h2', `${nomes[op.tipo]} · ${op.acao === 'CRIAR' ? 'Cadastro' : 'Alteração'}`), selo(op.estado === 'CONFLITO' ? 'Conflito' : op.estado === 'ERRO' ? 'Revisar' : bloqueada ? 'Aguardando etapa anterior' : 'Pendente', op.estado === 'PENDENTE' ? 'pendente' : 'erro'));
    const { atendimento, pessoa } = fichaDaPendencia(estado, op);
    cartao.append(titulo, elemento('p', `Pessoa: ${pessoa?.nome ?? 'Não identificada neste dispositivo'}`),
      elemento('p', `Salvo em ${dataTexto(op.criadoEm)}`, 'detalhe'));
    if (op.erro) {
      for (const erro of errosDaPendencia(op, estado.medicamentos)) cartao.append(elemento('p',
        `${erro.rotulo}${erro.valor !== undefined ? ' (valor: ' + erro.valor + ')' : ''}: ${erro.mensagem}`, 'erro-texto'));
    }
    if (op.estado === 'CONFLITO' && op.acao === 'ATUALIZAR' && op.registroServidor) {
      const envoltorio = elemento('div', undefined, 'tabela'); envoltorio.append(comparacao(op)); cartao.append(envoltorio);
      const acoes = elemento('div', undefined, 'acoes');
      acoes.append(botao('Reenviar meus dados após revisão', async () => {
        await sincronizacao.revisar(op.operacaoId, true); await atualizar(); await sincronizar();
      }, ''), botao('Usar os dados do servidor', async () => {
        if (!window.confirm('Usar a versão do servidor e abandonar as alterações locais deste registro? Os demais registros serão mantidos.')) return;
        await sincronizacao.revisar(op.operacaoId, false); await atualizar(); await sincronizar();
      })); cartao.append(acoes);
    } else if (op.estado === 'ERRO') {
      const acoes = elemento('div', undefined, 'acoes');
      if (atendimento) acoes.append(botao('Corrigir ficha', () => {
        editarAtendimento(atendimento.id);
        mensagem('Confira os campos destacados na ficha e salve para reenviar.', true);
      }));
      acoes.append(botao('Tentar novamente', async () => {
        await banco.alterar(atual => { const item = atual.fila.find(o => o.operacaoId === op.operacaoId); if (item) item.estado = 'PENDENTE'; });
        await sincronizar();
      }));
      cartao.append(acoes);
    }
    fila.append(cartao);
  }
  $('#fila-vazia').hidden = estado.fila.length > 0;
  $('#logs-pendentes').textContent = `${estado.logs.length} evento(s) local(is) aguardando confirmação de envio.`;
}

function verMotivo(operacaoId) {
  abrirAba('sync');
  const cartao = document.getElementById(`operacao-${operacaoId}`);
  if (cartao) { cartao.scrollIntoView({ block: 'center' }); cartao.focus({ preventScroll: true }); }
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
async function sincronizar(automatico = false) {
  if (!sincronizacao || !conexao.online) return;
  try {
    const tarefa = sincronizacao.executar(); atualizarRede(); await tarefa;
    await atualizar();
    const texto = estado.fila.length ? `Dados atualizados. Há ${estado.fila.length} operação(ões) pendente(s); consulte Sincronização.` : 'Dados atualizados. Todas as operações locais foram sincronizadas.';
    $('#resumo-sync').textContent = texto;
    if (!automatico && $('#erros-ficha').hidden) mensagem(texto, estado.fila.some(op => op.estado !== 'PENDENTE'));
    return null;
  } catch (erro) {
    mensagem(erro.message, true); $('#resumo-sync').textContent = erro.message;
    if (erro.status === 401 || erro.status === 403) $('#renovar').hidden = false;
    return erro;
  } finally { atualizarRede(); }
}
$('#sincronizar').addEventListener('click', () => sincronizar());
$('#atualizar-cadastros').addEventListener('click', () => sincronizar());
$('#modo-offline').addEventListener('change', e => conexao.alterarSimulacao(e.target.checked));
conexao.assinar(async online => {
  atualizarRede();
  if (!repositorio) return;
  try {
    await repositorio.registrarAcao(online ? 'REDE_ONLINE' : 'REDE_OFFLINE', conexao.simularOffline ? 'Simulador de conectividade' : 'Estado da conexão do dispositivo');
    await atualizar();
    if (online) automatica?.solicitar();
    else mensagem('Modo offline. Você pode continuar registrando os atendimentos neste dispositivo.');
  } catch (erro) { mensagem(erro.message, true); }
});

async function iniciarSessao(novaSessao, restaurar = false) {
  painelAuditoria.limpar();
  const anterior = sessao?.profissional.id;
  automatica?.parar();
  if (sincronizacao?.execucao) await sincronizacao.execucao.catch(() => {});
  banco?.fechar();
  sessao = novaSessao;
  const sessaoAtual = novaSessao;
  banco = await new BancoLocal(sessao.profissional.id).abrir();
  repositorio = new RepositorioAtendimentos(banco);
  const bancoAtual = banco;
  const apiAtual = new ApiRemota(conexao, () => sessaoAtual);
  sincronizacao = new Sincronizacao(bancoAtual, apiAtual, conexao, atualizar);
  sessionStorage.setItem('mf-sessao', JSON.stringify(sessao));
  $('#acesso').hidden = true; $('#cliente').hidden = false; $('#sair').hidden = false; $('#renovar').hidden = true;
  $('#profissional').textContent = `${sessao.profissional.nome} · ${sessao.profissional.credencial}`;
  document.querySelectorAll('[data-cadastro-medicamento]').forEach(el => { el.hidden = !sessao.profissional.administrador; });
  $('[data-aba="auditoria"]').hidden = !sessao.profissional.administrador;
  if (!sessao.profissional.administrador && $('[data-aba="auditoria"]').classList.contains('ativo')) abrirAba('cadastro');
  await atualizar();
  if (!restaurar && anterior !== sessao.profissional.id) novaFicha();
  if (restaurar) novaFicha();
  let primeiraAtualizacao = true;
  automatica = new SincronizacaoAutomatica(conexao, async () => {
    if (sessao !== sessaoAtual) return null;
    const local = await bancoAtual.ler();
    if (sessao !== sessaoAtual) return null;
    if (primeiraAtualizacao || local.fila.length || local.logs.length || !conexao.servidorDisponivel || !local.ultimoSync ||
        Date.now() - Date.parse(local.ultimoSync) > 300000) {
      primeiraAtualizacao = false;
      return sincronizar(true);
    }
    try { await apiAtual.profissional(); if (sessao === sessaoAtual) atualizarRede(); return null; }
    catch (erro) {
      if (sessao === sessaoAtual) {
        mensagem(erro.message, true); atualizarRede();
        if (erro.status === 401 || erro.status === 403) $('#renovar').hidden = false;
      }
      return erro;
    }
  });
  automatica.iniciar();
}
$('#login').addEventListener('submit', async evento => {
  evento.preventDefault(); const form = evento.currentTarget; const enviar = form.querySelector('button'); enviar.disabled = true;
  try {
    const apiLogin = new ApiRemota(conexao, () => null);
    const resposta = await acessoLocal.autenticar(form.elements.credencial.value, form.elements.senha.value,
      conexao.online, (credencial, senha) => apiLogin.entrar(credencial.trim(), senha));
    form.elements.senha.value = '';
    await iniciarSessao(resposta);
    if (resposta.acessoLocal) mensagem('Acesso local aberto. Você pode registrar atendimentos sem conexão. O envio será retomado quando o servidor estiver acessível; se o token vencer, renove o acesso online.');
  } catch (erro) { mensagem(erro.message, true); }
  finally { enviar.disabled = false; }
});
$('#renovar').addEventListener('click', () => {
  if (sincronizacao?.execucao) return;
  $('#acesso').hidden = false; $('#cliente').hidden = true;
  $('#login').elements.credencial.value = sessao.profissional.credencial;
  $('#voltar-local').hidden = false;
});
$('#voltar-local').addEventListener('click', () => {
  if (sessao) { $('#acesso').hidden = true; $('#cliente').hidden = false; }
});
$('#sair').addEventListener('click', () => {
  if (sincronizacao?.execucao) return;
  automatica?.parar();
  painelAuditoria.limpar(); $('[data-aba="auditoria"]').hidden = true; abrirAba('cadastro');
  banco?.fechar(); banco = repositorio = sincronizacao = sessao = automatica = null;
  sessionStorage.removeItem('mf-sessao');
  $('#acesso').hidden = false; $('#cliente').hidden = true; $('#sair').hidden = true; $('#renovar').hidden = true;
  $('#profissional').textContent = '';
  $('#voltar-local').hidden = true;
  mensagem('Sessão encerrada. Registros e pendências permanecem guardados. Entre com sua credencial e senha para reabrir o acesso neste dispositivo, inclusive sem conexão.');
});
window.addEventListener('focus', () => automatica?.solicitar());
document.addEventListener('visibilitychange', () => { if (!document.hidden) automatica?.solicitar(); });

ficha.addEventListener('change', evento => {
  fichaAlterada = true; atualizarBotaoVersao();
  errosServidor = errosServidor.filter(e => e.campo && e.campo !== caminhoCampo(evento.target));
  if (!$('#erros-ficha').hidden) revalidarFicha();
});
painelAuditoria = new PainelAuditoria($('#painel-auditoria'), new ApiRemota(conexao, () => sessao), conexao,
  () => sessao?.profissional, erro => { if (erro.status === 401 || erro.status === 403) $('#renovar').hidden = false; }, atualizarRede);
for (const nome of ['frequenciaCardiaca', 'frequenciaRespiratoria', 'pressaoSistolica', 'pressaoDiastolica']) campo(nome).max = '2147483647';
atualizarRede(); preencherCores('VERDE'); novaFicha();
$('#atualizar-app').addEventListener('click', async () => {
  if (fichaAlterada) return;
  const esperando = registroServiceWorker?.waiting;
  if (esperando) { atualizacaoSolicitada = true; esperando.postMessage({ tipo: 'ATIVAR_ATUALIZACAO' }); }
});
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (atualizacaoSolicitada) window.location.reload();
  });
  navigator.serviceWorker.ready.then(() => { $('#estado-offline').textContent = 'Interface disponível offline neste navegador.'; });
  const acompanharRegistro = registro => {
    if (registroServiceWorker === registro) return;
    registroServiceWorker = registro;
    const oferecer = () => { if (registro.waiting) { $('#atualizacao-app').hidden = false; atualizarBotaoVersao(); } };
    oferecer();
    registro.addEventListener('updatefound', () => {
      registro.installing?.addEventListener('statechange', oferecer);
    });
    window.addEventListener('online', () => registro.update().catch(() => {}));
    window.addEventListener('focus', () => { if (navigator.onLine) registro.update().catch(() => {}); });
  };
  navigator.serviceWorker.getRegistration('./').then(async existente => {
    if (existente) acompanharRegistro(existente);
    if (navigator.onLine) acompanharRegistro(await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }));
    else if (!existente) $('#estado-offline').textContent = 'Abra o aplicativo com conexão para preparar a interface offline.';
  }).catch(() => {
    if (!navigator.serviceWorker.controller) $('#estado-offline').textContent = 'A interface offline não pôde ser preparada. Abra online novamente antes da demonstração.';
  });
} else $('#estado-offline').textContent = 'Para reabrir a interface offline, utilize HTTPS ou o acesso local pelo túnel SSH.';
try {
  const salva = JSON.parse(sessionStorage.getItem('mf-sessao') ?? 'null');
  if (salva?.profissional?.id && salva?.token) await iniciarSessao(salva, true);
} catch (erro) { mensagem(erro.message, true); }
