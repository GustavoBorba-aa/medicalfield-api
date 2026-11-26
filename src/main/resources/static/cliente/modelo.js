import { erroNumericoAntigo, errosDaPendencia, validarDose } from './validacao.js?v=20261123.3';

// Funções de dados: podem ser estudadas e testadas sem abrir o navegador.
export const TABELAS = { PESSOA: 'pessoas', PRONTUARIO: 'prontuarios', ATENDIMENTO: 'atendimentos' };
export const novoId = () => crypto.randomUUID();
export const agora = () => new Date().toISOString();
export const copiar = valor => structuredClone(valor);

export function estadoInicial() {
  return { pessoas: [], prontuarios: [], atendimentos: [], medicamentos: [], regras: [], fila: [], logs: [], ultimoSync: null };
}

// Identifica a ficha sem alterar os dados nem a operação que ainda aguarda envio.
export function fichaDaPendencia(estado, op) {
  const atendimento = estado.atendimentos.find(a => op.tipo === 'ATENDIMENTO' ? a.id === op.id
    : op.tipo === 'PRONTUARIO' ? a.prontuarioId === op.id
    : estado.prontuarios.some(p => p.id === a.prontuarioId && p.pessoaId === op.id));
  const prontuario = estado.prontuarios.find(p => p.id === (atendimento?.prontuarioId ?? (op.tipo === 'PRONTUARIO' ? op.id : null)));
  const pessoa = estado.pessoas.find(p => p.id === (op.tipo === 'PESSOA' ? op.id : prontuario?.pessoaId));
  return { atendimento, pessoa };
}

export function mensagemDaPendencia(op) {
  const erro = op.erro ?? '';
  // As pendências antigas já foram salvas com a mensagem genérica da validação.
  if (op.tipo === 'ATENDIMENTO' && erroNumericoAntigo(erro)) {
    return 'Dose do medicamento: aceita até 12 algarismos na parte inteira e 6 casas decimais. ' +
      errosDaPendencia(op).map(e => `${e.rotulo}${e.valor !== undefined ? ' (valor: ' + e.valor + ')' : ''}: ${e.mensagem}`).join(' ');
  }
  return erro.replace(/medicamentos\[(\d+)\]\.dose:/g,
    (_, indice) => `Medicamento ${Number(indice) + 1} — Dose:`);
}

export function normalizar(tipo, registro) {
  if (tipo === 'PESSOA') return {
    id: registro.id, nome: registro.nome, documento: registro.documento ?? null,
    dataNascimento: registro.dataNascimento ?? null, versao: registro.versao ?? 0
  };
  if (tipo === 'PRONTUARIO') return {
    id: registro.id, pessoaId: registro.pessoaId ?? registro.pessoa?.id,
    alergias: registro.alergias ?? '', historico: registro.historico ?? '', versao: registro.versao ?? 0
  };
  return {
    id: registro.id, prontuarioId: registro.prontuarioId ?? registro.prontuario?.id,
    ocorridoEm: registro.ocorridoEm, glasgow: registro.glasgow ?? null,
    protocoloTriagem: registro.protocoloTriagem, classificacao: registro.classificacao,
    observacoes: registro.observacoes ?? '', sinaisVitais: registro.sinaisVitais ?? null,
    medicamentos: (registro.medicamentos ?? []).map(m => ({
      medicamentoId: m.medicamentoId ?? m.medicamento?.id, dose: m.dose,
      unidade: m.unidade, via: m.via, administradoEm: m.administradoEm
    })), versao: registro.versao ?? 0
  };
}

export function substituir(lista, registro) {
  const indice = lista.findIndex(r => r.id === registro.id);
  if (indice < 0) lista.push(copiar(registro));
  else lista[indice] = copiar(registro);
}

export function registrarLog(estado, acao, entidadeId = null, detalhe = '') {
  estado.logs.push({ eventoId: novoId(), ocorridoEm: agora(), acao, entidadeId, detalhe });
}

function conteudo(registro) {
  const { id, versao, ...dados } = registro;
  if (dados.medicamentos) dados.medicamentos = dados.medicamentos.map(m => ({ ...m, dose: validarDose(m.dose).valor ?? String(m.dose) }));
  return JSON.stringify(dados);
}

function trocarDependencias(estado, mapa) {
  for (const op of estado.fila) op.dependencias = op.dependencias.map(id => mapa.get(id) ?? id);
}

// Cada operação tem sua chave e seu corpo imutáveis. Uma revisão recebe outra chave.
export function enfileirar(estado, tipo, entrada) {
  const dados = normalizar(tipo, entrada);
  const tabela = estado[TABELAS[tipo]];
  const anterior = tabela.find(r => r.id === dados.id);
  if (anterior && conteudo(anterior) === conteudo(dados)) return;
  const anteriores = estado.fila.filter(op => op.tipo === tipo && op.id === dados.id);
  const ultima = anteriores.at(-1);
  if (ultima?.estado === 'CONFLITO') throw new Error('Revise primeiro o conflito desse registro na aba Sincronização.');

  // Uma operação que o servidor recusou pode ser corrigida no formulário.
  if (ultima?.estado === 'ERRO') {
    const chaveAnterior = ultima.operacaoId;
    ultima.operacaoId = novoId();
    ultima.dados = { ...dados, versao: ultima.versaoBase ?? null };
    ultima.estado = 'PENDENTE'; ultima.erro = null;
    trocarDependencias(estado, new Map([[chaveAnterior, ultima.operacaoId]]));
    dados.versao = ultima.acao === 'CRIAR' ? 0 : ultima.versaoBase + 1;
    substituir(tabela, dados);
    registrarLog(estado, 'CORRECAO_LOCAL', dados.id, tipo);
    return;
  }

  const dependencias = [];
  if (ultima) dependencias.push(ultima.operacaoId);
  const referencia = tipo === 'PRONTUARIO' ? dados.pessoaId : tipo === 'ATENDIMENTO' ? dados.prontuarioId : null;
  if (referencia) {
    const pai = estado.fila.filter(op => op.id === referencia).at(-1);
    if (pai) dependencias.push(pai.operacaoId);
  }
  const criar = !anterior;
  const versaoBase = criar ? null : entrada.versao ?? anterior.versao;
  estado.fila.push({
    operacaoId: novoId(), tipo, id: dados.id, acao: criar ? 'CRIAR' : 'ATUALIZAR',
    versaoBase, dados: { ...copiar(dados), versao: versaoBase }, dependencias,
    estado: 'PENDENTE', criadoEm: agora(), erro: null
  });
  dados.versao = criar ? 0 : versaoBase + 1;
  substituir(tabela, dados);
  registrarLog(estado, criar ? 'CRIACAO_LOCAL' : 'ALTERACAO_LOCAL', dados.id, tipo);
}

export function operacaoPronta(estado) {
  const pendentes = new Set(estado.fila.map(op => op.operacaoId));
  return estado.fila.find(op => op.estado === 'PENDENTE' && op.dependencias.every(id => !pendentes.has(id)));
}

export function confirmarOperacao(estado, operacaoId, registro) {
  const op = estado.fila.find(o => o.operacaoId === operacaoId);
  if (!op) return;
  estado.fila = estado.fila.filter(o => o.operacaoId !== operacaoId);
  // Uma resposta antiga não pode apagar uma edição feita enquanto o pedido estava em voo.
  if (!estado.fila.some(o => o.tipo === op.tipo && o.id === op.id)) {
    substituir(estado[TABELAS[op.tipo]], normalizar(op.tipo, registro));
  }
}

export function incorporarSnapshot(estado, snapshot) {
  for (const [tipo, tabela] of Object.entries(TABELAS)) {
    for (const registro of snapshot[tabela] ?? []) {
      if (!estado.fila.some(op => op.tipo === tipo && op.id === registro.id)) {
        substituir(estado[tabela], normalizar(tipo, registro));
      }
    }
  }
  estado.medicamentos = copiar(snapshot.medicamentos ?? []);
  estado.regras = copiar(snapshot.regras ?? []);
  estado.ultimoSync = agora();
}

export function prepararReenvio(estado, operacaoId) {
  const conflito = estado.fila.find(op => op.operacaoId === operacaoId);
  if (!conflito?.registroServidor || conflito.acao !== 'ATUALIZAR') {
    throw new Error('Este caso precisa ser corrigido no formulário. O servidor não devolveu uma versão para revisão.');
  }
  let versao = conflito.registroServidor.versao;
  const mapa = new Map();
  const inicio = estado.fila.indexOf(conflito);
  for (const op of estado.fila.slice(inicio)) {
    if (op.tipo !== conflito.tipo || op.id !== conflito.id) continue;
    const antiga = op.operacaoId;
    op.operacaoId = novoId(); mapa.set(antiga, op.operacaoId);
    op.versaoBase = versao++; op.dados.versao = op.versaoBase;
    op.estado = 'PENDENTE'; op.erro = null; delete op.registroServidor;
  }
  trocarDependencias(estado, mapa);
  const local = estado[TABELAS[conflito.tipo]].find(r => r.id === conflito.id);
  if (local) local.versao = versao;
  registrarLog(estado, 'CONFLITO_REVISADO', conflito.id, 'Reenvio dos dados locais após revisão explícita.');
}

export function aceitarServidor(estado, operacaoId) {
  const conflito = estado.fila.find(op => op.operacaoId === operacaoId);
  if (!conflito?.registroServidor || conflito.acao !== 'ATUALIZAR') throw new Error('Versão do servidor indisponível para este conflito.');
  const removidas = new Set(estado.fila.filter(op => op.tipo === conflito.tipo && op.id === conflito.id).map(op => op.operacaoId));
  estado.fila = estado.fila.filter(op => !removidas.has(op.operacaoId));
  for (const op of estado.fila) op.dependencias = op.dependencias.filter(id => !removidas.has(id));
  substituir(estado[TABELAS[conflito.tipo]], normalizar(conflito.tipo, conflito.registroServidor));
  registrarLog(estado, 'CONFLITO_REVISADO', conflito.id, 'Versão do servidor escolhida após revisão explícita.');
}
