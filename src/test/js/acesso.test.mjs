import test from 'node:test';
import assert from 'node:assert/strict';
import { AcessoLocal } from '../../main/resources/static/cliente/acesso.js';

const sessao = { token: 'token-ficticio-somente-teste', profissional: { id: 'profissional-ficticio', credencial: 'SOCORRISTA-TESTE', nome: 'Demonstração' } };
const senha = 'Senha!Ficticia2026';
function armazenamento() {
  const registros = new Map();
  return { registros, async gravar(r) { registros.set(r.credencial, structuredClone(r)); }, async ler(c) { return structuredClone(registros.get(c)); } };
}

test('acesso preparado online reabre em outra instância sem rede e sem gravar senha ou token em texto', async () => {
  const armazem = armazenamento();
  const primeiro = new AcessoLocal(armazem);
  assert.equal(await primeiro.autenticar('SOCORRISTA-TESTE', senha, true, async () => sessao), sessao);
  const registro = armazem.registros.get('SOCORRISTA-TESTE');
  assert.deepEqual(Object.keys(registro).sort(), ['cifrado', 'credencial', 'iv', 'salt', 'versao']);
  const texto = new TextDecoder().decode(registro.cifrado);
  assert.ok(!texto.includes(senha) && !texto.includes(sessao.token));
  const reaberta = await new AcessoLocal(armazem).autenticar(' socorrista-teste ', senha, false, () => assert.fail('Não deve chamar a rede'));
  assert.equal(reaberta.acessoLocal, true); assert.equal(reaberta.profissional.id, sessao.profissional.id);
  assert.equal(reaberta.token, sessao.token);
});
test('primeiro acesso sem preparação online é recusado', async () => {
  await assert.rejects(new AcessoLocal(armazenamento()).entrar('SOCORRISTA-TESTE', senha), /Entre uma vez com conexão/);
});
test('senha incorreta e conteúdo cifrado adulterado não liberam o perfil', async () => {
  const armazem = armazenamento(), acesso = new AcessoLocal(armazem);
  await acesso.preparar(sessao, senha);
  await assert.rejects(acesso.entrar('SOCORRISTA-TESTE', 'SenhaErrada!'), /Confira a credencial e a senha/);
  new Uint8Array(armazem.registros.get('SOCORRISTA-TESTE').cifrado)[0] ^= 1;
  await assert.rejects(acesso.entrar('SOCORRISTA-TESTE', senha), /Confira a credencial e a senha/);
});
test('recusa 401 ou 403 da API não usa o acesso preparado para contornar o servidor', async () => {
  const acesso = new AcessoLocal(armazenamento()); await acesso.preparar(sessao, senha);
  for (const status of [401, 403]) {
    await assert.rejects(acesso.autenticar('SOCORRISTA-TESTE', senha, true, async () => { throw Object.assign(new Error('Recusado'), { status }); }), e => e.status === status);
  }
});
test('queda do servidor permite abrir o perfil local já preparado', async () => {
  const acesso = new AcessoLocal(armazenamento()); await acesso.preparar(sessao, senha);
  const reaberta = await acesso.autenticar('SOCORRISTA-TESTE', senha, true, async () => { throw Object.assign(new Error('Sem conexão'), { status: 0 }); });
  assert.equal(reaberta.acessoLocal, true);
});
test('uma nova entrada online substitui a preparação local quando a senha muda', async () => {
  const acesso = new AcessoLocal(armazenamento()); await acesso.preparar(sessao, senha);
  const novaSenha = 'Outra!SenhaFicticia2026';
  await acesso.autenticar('SOCORRISTA-TESTE', novaSenha, true, async () => sessao);
  await assert.rejects(acesso.entrar('SOCORRISTA-TESTE', senha));
  assert.equal((await acesso.entrar('SOCORRISTA-TESTE', novaSenha)).profissional.id, sessao.profissional.id);
});
