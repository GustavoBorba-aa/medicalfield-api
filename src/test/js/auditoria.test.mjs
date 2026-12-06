import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizarAcesso, filtrarAuditoria, consultarAuditoria } from '../../main/resources/static/cliente/auditoria.js';

test('os sete campos de acesso são preservados entre contratos Java e externos', () => {
  const java = { id: '1', dataHora: '2026-11-30T10:00:00Z', ipCliente: '192.0.2.1', profissionalId: null, metodo: 'GET', rota: '/pessoa', statusCode: 401, duracaoMs: 0 };
  const python = { id: '1', data_hora: java.dataHora, ip_cliente: java.ipCliente, profissional_id: null, metodo: 'GET', rota: '/pessoa', status_code: 401, duracao_ms: 0 };
  assert.deepEqual(normalizarAcesso(java, 'java'), { ...java, servico: 'java' });
  assert.deepEqual(normalizarAcesso(python, 'java'), { ...java, servico: 'java' });
  assert.equal(normalizarAcesso({ ...java, token: 'Não exibir' }, 'java').token, undefined);
});

test('filtros combinam API, erros e busca sem acentos sem alterar a lista', () => {
  const registros = [{ servico: 'java', rota: '/pessoa', statusCode: 401, profissionalId: null },
    { servico: 'python', rota: '/documentos/ficha', statusCode: 200, profissionalId: 'profissional-ficticio' },
    { servico: 'java', rota: '/medicamento', statusCode: 400, profissionalId: 'profissional-ficticio' }];
  assert.equal(filtrarAuditoria(registros, { servico: 'java', status: 'erro' }).length, 2);
  assert.equal(filtrarAuditoria(registros, { busca: 'FICHA', status: 'sucesso' }).length, 1);
  assert.equal(filtrarAuditoria(registros, { busca: 'não existe' }).length, 0);
  assert.equal(filtrarAuditoria([{ acao: 'ATUALIZAÇÃO' }], { busca: 'atualizacao' }).length, 1);
  assert.equal(registros.length, 3);
});

test('consulta unifica e ordena logs das três APIs pela data de ocorrência', async () => {
  const api = { async auditoria(fonte) { return fonte === 'java' ? [{ dataHora: '2026-11-30T10:00:00Z', statusCode: 401 }]
    : [{ data_hora: fonte === 'python' ? '2026-11-30T10:01:00Z' : '2026-11-30T09:00:00Z', status_code: 200 }]; } };
  const resultado = await consultarAuditoria(api, 'acessos');
  assert.deepEqual(resultado.registros.map(r => r.servico), ['python', 'java', 'node']);
  assert.deepEqual(resultado.avisos, []);
});

test('falha em uma API não esconde os registros das outras', async () => {
  const erro = Object.assign(new Error('Acesso expirado'), { status: 401 });
  const resultado = await consultarAuditoria({ async auditoria(fonte) { if (fonte === 'python') throw erro; return [{ dataHora: '2026-11-30T10:00:00Z' }]; } }, 'acessos');
  assert.equal(resultado.registros.length, 2); assert.match(resultado.avisos[0], /Python.*Acesso expirado/);
  assert.equal(resultado.erros[0].status, 401);
});

test('eventos offline usam a data de ocorrência e mantêm a data de recebimento', async () => {
  const evento = { ocorridoEm: '2026-11-30T08:00:00Z', recebidoEm: '2026-11-30T10:00:00Z', acao: 'REDE_OFFLINE' };
  const resultado = await consultarAuditoria({ async auditoria(fonte) { assert.equal(fonte, 'offline'); return [evento]; } }, 'offline');
  assert.equal(resultado.registros[0].dataHora, evento.ocorridoEm); assert.equal(resultado.registros[0].recebidoEm, evento.recebidoEm);
});

test('resposta inválida é exibida como falha de consulta, sem inventar registros', async () => {
  const resultado = await consultarAuditoria({ async auditoria() { return { erro: 'Não é uma lista' }; } }, 'alteracoes');
  assert.equal(resultado.registros.length, 0); assert.match(resultado.avisos[0], /não devolveu uma lista/);
});
