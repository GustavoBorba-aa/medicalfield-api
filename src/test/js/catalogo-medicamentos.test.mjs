import test from 'node:test';
import assert from 'node:assert/strict';
import { CatalogoMedicamentos } from '../../main/resources/static/cliente/catalogo-medicamentos.js';
import { ErroApi } from '../../main/resources/static/cliente/api.js';
import { estadoInicial, novoId } from '../../main/resources/static/cliente/modelo.js';

function preparar(api = {}) {
  const estado = estadoInicial();
  estado.fila.push({ operacaoId: novoId(), tipo: 'ATENDIMENTO', dados: { observacoes: 'Ficha pendente' } });
  const banco = { nome: novoId(), async alterar(fn) { return fn(estado); } };
  const dados = { id: novoId(), nome: 'Medicamento fictício', apresentacao: 'Demonstração', unidade: 'unidade' };
  const conexao = { online: true }, profissional = { administrador: true };
  const catalogo = new CatalogoMedicamentos(banco, api, conexao, profissional);
  return { estado, banco, dados, conexao, profissional, catalogo };
}

test('cadastro confirmado fica no catálogo local sem alterar a ficha pendente', async () => {
  const contexto = preparar({ async cadastrarMedicamento(dados) { return { ...dados, ativo: true }; } });
  const fila = structuredClone(contexto.estado.fila);
  const salvo = await contexto.catalogo.cadastrar(contexto.dados);
  assert.deepEqual(contexto.estado.medicamentos, [salvo]);
  assert.deepEqual(contexto.estado.fila, fila);
});

test('cadastro offline ou sem administrador não faz pedido nem cria medicamento local', async () => {
  const contexto = preparar({ cadastrarMedicamento() { assert.fail('Não deve chamar a API'); } });
  contexto.conexao.online = false;
  await assert.rejects(contexto.catalogo.cadastrar(contexto.dados), /Conecte-se/);
  contexto.conexao.online = true; contexto.profissional.administrador = false;
  await assert.rejects(contexto.catalogo.cadastrar(contexto.dados), erro => erro.status === 403);
  assert.equal(contexto.estado.medicamentos.length, 0);
});

test('validação recusada pelo servidor mantém catálogo e pendências', async () => {
  const erro = new ErroApi('Informe a apresentação do medicamento.', 400);
  const contexto = preparar({ async cadastrarMedicamento() { throw erro; } });
  const antes = structuredClone(contexto.estado);
  await assert.rejects(contexto.catalogo.cadastrar(contexto.dados), erro);
  assert.deepEqual(contexto.estado, antes);
});

test('resposta perdida recupera a mesma UUID já gravada no servidor', async () => {
  let salvo, chamadas = 0;
  const contexto = preparar({
    async cadastrarMedicamento(dados) { chamadas++; salvo = { ...dados, ativo: true }; throw new ErroApi('Resposta perdida'); },
    async medicamentos() { return [salvo]; }
  });
  assert.equal((await contexto.catalogo.cadastrar(contexto.dados)).id, contexto.dados.id);
  assert.equal(chamadas, 1); assert.equal(contexto.estado.medicamentos.length, 1);
});

test('repetição após falha de armazenamento recupera cadastro sem duplicação', async () => {
  let salvo, tentativas = 0;
  const contexto = preparar({
    async cadastrarMedicamento(dados) {
      if (salvo) throw new ErroApi('Medicamento já cadastrado', 409);
      salvo = { ...dados, ativo: true }; return salvo;
    },
    async medicamentos() { return [salvo]; }
  });
  const alterar = contexto.banco.alterar;
  contexto.banco.alterar = fn => { if (!tentativas++) throw new Error('Armazenamento indisponível'); return alterar(fn); };
  await assert.rejects(contexto.catalogo.cadastrar(contexto.dados), /Armazenamento indisponível/);
  await contexto.catalogo.cadastrar(contexto.dados);
  await contexto.catalogo.cadastrar(contexto.dados);
  assert.equal(contexto.estado.medicamentos.length, 1);
  assert.equal(contexto.estado.medicamentos[0].id, salvo.id);
});

test('conflito com outro conteúdo não é marcado como cadastro confirmado', async () => {
  const contexto = preparar({
    async cadastrarMedicamento() { throw new ErroApi('Medicamento já cadastrado', 409); },
    async medicamentos() { return [{ ...contexto.dados, nome: 'Outro nome' }]; }
  });
  await assert.rejects(contexto.catalogo.cadastrar(contexto.dados), /confirmado com outros dados/);
  assert.equal(contexto.estado.medicamentos.length, 0);
});

test('resposta sem confirmação da UUID não cria medicamento somente no navegador', async () => {
  const contexto = preparar({ async cadastrarMedicamento() { return { id: novoId() }; } });
  await assert.rejects(contexto.catalogo.cadastrar(contexto.dados), /não confirmou/);
  assert.equal(contexto.estado.medicamentos.length, 0);
});

test('edição mantém UUID e não altera a ficha pendente', async () => {
  const contexto = preparar({ async editarMedicamento(id, dados) { assert.equal(id, dados.id); return { ...dados }; } });
  contexto.estado.medicamentos.push({ ...contexto.dados, ativo: true });
  const fila = structuredClone(contexto.estado.fila), dados = { ...contexto.dados, nome: 'Nome corrigido', ativo: true };
  await contexto.catalogo.editar(dados);
  assert.deepEqual(contexto.estado.medicamentos, [dados]); assert.deepEqual(contexto.estado.fila, fila);
});

test('inativação mantém referências da ficha e retém o cadastro local', async () => {
  const contexto = preparar({ async inativarMedicamento(id) { return { ...contexto.dados, id, ativo: false }; } });
  contexto.estado.medicamentos.push({ ...contexto.dados, ativo: true });
  contexto.estado.fila[0].dados.medicamentos = [{ medicamentoId: contexto.dados.id, dose: '0.125' }];
  const fila = structuredClone(contexto.estado.fila);
  await contexto.catalogo.inativar(contexto.dados.id);
  assert.equal(contexto.estado.medicamentos.length, 1); assert.equal(contexto.estado.medicamentos[0].ativo, false);
  assert.deepEqual(contexto.estado.fila, fila);
});

test('edição e inativação recusadas não alteram o banco local', async () => {
  const contexto = preparar({ async editarMedicamento() { throw new ErroApi('Dados inválidos', 400); },
    async inativarMedicamento() { throw new ErroApi('Não encontrado', 404); } });
  contexto.estado.medicamentos.push({ ...contexto.dados, ativo: true }); const antes = structuredClone(contexto.estado);
  await assert.rejects(contexto.catalogo.editar(contexto.dados), erro => erro.status === 400);
  await assert.rejects(contexto.catalogo.inativar(contexto.dados.id), erro => erro.status === 404);
  assert.deepEqual(contexto.estado, antes);
});

test('edição e inativação exigem rede e administrador', async () => {
  const contexto = preparar({ editarMedicamento() { assert.fail('Não deve chamar a rede'); }, inativarMedicamento() { assert.fail('Não deve chamar a rede'); } });
  contexto.conexao.online = false;
  await assert.rejects(contexto.catalogo.editar(contexto.dados), /Conecte-se/);
  await assert.rejects(contexto.catalogo.inativar(contexto.dados.id), /Conecte-se/);
  contexto.conexao.online = true; contexto.profissional.administrador = false;
  await assert.rejects(contexto.catalogo.editar(contexto.dados), erro => erro.status === 403);
  await assert.rejects(contexto.catalogo.inativar(contexto.dados.id), erro => erro.status === 403);
});

test('inativação com resposta perdida é recuperada pelo catálogo remoto', async () => {
  const contexto = preparar({ async inativarMedicamento() { throw new ErroApi('Resposta perdida'); },
    async medicamentos() { return [{ ...contexto.dados, ativo: false }]; } });
  await contexto.catalogo.inativar(contexto.dados.id);
  assert.equal(contexto.estado.medicamentos[0].ativo, false);
});

test('reativação disponibiliza o mesmo medicamento novamente', async () => {
  const contexto = preparar({ async editarMedicamento(id, dados) { return { ...dados, id }; } });
  contexto.estado.medicamentos.push({ ...contexto.dados, ativo: false });
  await contexto.catalogo.editar({ ...contexto.dados, ativo: true });
  assert.equal(contexto.estado.medicamentos.length, 1); assert.equal(contexto.estado.medicamentos[0].ativo, true);
});
