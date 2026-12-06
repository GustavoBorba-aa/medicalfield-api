import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { validarDose, errosDasDoses, errosDaPendencia, erroNumericoAntigo } from '../../main/resources/static/cliente/validacao.js';
import { estadoInicial, enfileirar, novoId } from '../../main/resources/static/cliente/modelo.js';

test('dose decimal preserva precisão, aceita vírgula e notação científica sem arredondar', () => {
  for (const [entrada, esperado] of [['0,125', '0.125'], ['999999999999.999999', '999999999999.999999'],
    ['0.000001', '0.000001'], ['1e-6', '0.000001'], ['001.250000', '1.250000'], [',5', '0.5'], ['5.', '5']]) {
    assert.deepEqual(validarDose(entrada), { valor: esperado, erro: null });
  }
});

test('dose inválida explica o limite exato sem escolher um valor substituto', () => {
  assert.match(validarDose('0.1234567').erro, /7 casas decimais.*limite é 6/);
  assert.match(validarDose('1000000000000').erro, /mais de 12/);
  for (const entrada of ['', '0', '-1', 'Infinity', '1,2.3', '1e999999999']) {
    const resultado = validarDose(entrada);
    assert.ok(resultado.erro); assert.equal(resultado.valor, undefined);
  }
});

test('pendência antiga localiza o medicamento inválido, mostra nome e valor e mantém os dados', () => {
  const op = { tipo: 'ATENDIMENTO', erro: 'valor numérico fora do limite (<12 dígito>.<6 dígitos> esperar)', dados: {
    medicamentos: [{ medicamentoId: 'a', dose: 0.125 }, { medicamentoId: 'b', dose: 0.1234567 }]
  } };
  const antes = structuredClone(op);
  const erros = errosDaPendencia(op, [{ id: 'b', nome: 'Medicamento fictício B' }]);
  assert.equal(erros.length, 1); assert.equal(erros[0].campo, 'medicamentos[1].dose');
  assert.match(erros[0].rotulo, /Medicamento 2.*Medicamento fictício B/);
  assert.equal(erros[0].valor, '0.1234567'); assert.match(erros[0].mensagem, /7 casas decimais/);
  assert.deepEqual(op, antes);
  assert.equal(errosDasDoses({ medicamentos: [{ dose: '0,125' }] }).length, 0);
});

test('erro antigo tolera acentos, espaços e quebras de linha', () => {
  assert.equal(erroNumericoAntigo('VALOR NUMÉRICO\nFORA DO LIMITE (<12 dígitos>.<6 dígitos>)'), true);
  assert.equal(erroNumericoAntigo('numeric value out of bounds (<12 digits>.<6 digits>)'), true);
  assert.equal(erroNumericoAntigo('Servidor indisponível'), false);
});

test('erros do servidor preservam os caminhos dos outros campos para destacar a ficha', () => {
  const erros = errosDaPendencia({ tipo: 'ATENDIMENTO', erro: 'medicamentos[1].unidade: tamanho deve ser entre 0 e 30; sinaisVitais.saturacao: deve ser menor ou igual a 100' });
  assert.equal(erros[0].campo, 'medicamentos[1].unidade'); assert.equal(erros[0].rotulo, 'Medicamento 2 — Unidade');
  assert.equal(erros[1].campo, 'sinaisVitais.saturacao'); assert.equal(erros[1].rotulo, 'Saturação');
});

test('fila guarda a dose textual exata para envio à API Java', () => {
  const estado = estadoInicial();
  enfileirar(estado, 'ATENDIMENTO', { id: novoId(), prontuarioId: novoId(), medicamentos: [{ medicamentoId: novoId(), dose: '999999999999.999999' }] });
  assert.equal(estado.atendimentos[0].medicamentos[0].dose, '999999999999.999999');
  assert.equal(JSON.parse(JSON.stringify(estado.fila[0])).dados.medicamentos[0].dose, '999999999999.999999');
});

test('reabrir dose numérica recebida da API e salvar o mesmo valor textual não cria alteração', () => {
  const estado = estadoInicial();
  const registro = { id: novoId(), prontuarioId: novoId(), ocorridoEm: '2026-11-22T10:00:00Z', glasgow: null,
    protocoloTriagem: 'START', classificacao: 'VERDE', observacoes: '', sinaisVitais: null, versao: 0,
    medicamentos: [{ medicamentoId: novoId(), dose: 0.125, unidade: 'unidade', via: 'DEMONSTRACAO', administradoEm: '2026-11-22T10:00:00Z' }] };
  estado.atendimentos.push(structuredClone(registro));
  registro.medicamentos[0].dose = '0.125'; enfileirar(estado, 'ATENDIMENTO', registro);
  assert.equal(estado.fila.length, 0); assert.equal(estado.logs.length, 0);
});

async function ambienteWorker() {
  const eventos = {}, cachesAtuais = new Map(), adicionados = [];
  let ativacoes = 0, conectado = true;
  const cache = { async addAll(reqs) { adicionados.push(...reqs.map(r => r.url)); }, async match() { return new Response('pagina-offline'); } };
  const ambiente = { URL, Request, Response, caches: {
    async open(nome) { cachesAtuais.set(nome, cache); return cache; }, async keys() { return ['medicalfield-cliente-v4', 'outro-aplicativo', ...cachesAtuais.keys()]; },
    async delete(nome) { cachesAtuais.delete(nome); return true; }
  }, self: { location: { href: 'https://medicalfield.test/cliente/sw.js' }, addEventListener(nome, fn) { eventos[nome] = fn; },
    async skipWaiting() { ativacoes++; }, clients: { async claim() {} } },
    async fetch() { if (!conectado) throw new Error('Sem rede'); return new Response('pagina-atual'); }
  };
  vm.runInNewContext(await readFile(new URL('../../main/resources/static/cliente/sw.js', import.meta.url), 'utf8'), ambiente);
  return { eventos, adicionados, get ativacoes() { return ativacoes; }, desconectar() { conectado = false; } };
}

test('atualização guarda arquivos de uma única versão e espera a ação do usuário para ativar', async () => {
  const ambiente = await ambienteWorker();
  let pronta; ambiente.eventos.install({ waitUntil(p) { pronta = p; } }); await pronta;
  assert.equal(ambiente.ativacoes, 0); assert.ok(ambiente.adicionados.some(url => url.endsWith('validacao.js?v=20261130.3')));
  assert.ok(ambiente.adicionados.some(url => url.endsWith('cores.css?v=20261130.3')));
  assert.ok(ambiente.adicionados.some(url => url.endsWith('catalogo-medicamentos.js?v=20261130.3')));
  assert.ok(ambiente.adicionados.some(url => url.endsWith('auditoria.js?v=20261130.3')));
  assert.ok(ambiente.adicionados.filter(url => /\.(js|css)(\?|$)/.test(url)).every(url => url.endsWith('?v=20261130.3')));
  ambiente.eventos.message({ data: { tipo: 'ATIVAR_ATUALIZACAO' }, waitUntil(p) { pronta = p; } }); await pronta;
  assert.equal(ambiente.ativacoes, 1);
});

test('página recebe a versão atual online e reabre a interface armazenada quando está offline', async () => {
  const ambiente = await ambienteWorker();
  let resposta;
  const evento = { request: { method: 'GET', mode: 'navigate', url: 'https://medicalfield.test/cliente/index.html?atualizacao=20261127.3' }, respondWith(p) { resposta = p; } };
  ambiente.eventos.fetch(evento); assert.equal(await (await resposta).text(), 'pagina-atual');
  ambiente.desconectar(); ambiente.eventos.fetch(evento); assert.equal(await (await resposta).text(), 'pagina-offline');
});

test('worker não intercepta login nem APIs e não mistura arquivos de versões antigas', async () => {
  const ambiente = await ambienteWorker();
  for (const url of ['/auth/login', '/pessoa', '/sync', '/cliente/modelo.js?v=antiga', '/cliente/modelo.js']) {
    ambiente.eventos.fetch({ request: { method: 'GET', mode: 'cors', url: 'https://medicalfield.test' + url }, respondWith() { assert.fail('Não deve interceptar esta rota'); } });
  }
});
