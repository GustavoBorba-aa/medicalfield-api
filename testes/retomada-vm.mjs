// Regressão na VM: reabrir sem rede, cadastrar, sincronizar e repetir um envio já confirmado.
// Não cria uma nova mensagem SMTP: o replay exige estado ENVIADO e o mesmo PDF anterior.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MF_PLAYWRIGHT_MODULE || 'playwright');
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const acesso = JSON.parse(await readFile(path.join(raiz, '.local/validacao-acesso.json'), 'utf8'));
const anterior = JSON.parse(await readFile(path.join(raiz, 'docs/validacao/roteiro-vm-resultados.json'), 'utf8'));
const pdfAnterior = await readFile(path.join(raiz, 'docs/validacao/ficha-roteiro-ficticia.pdf'));
const base = acesso.baseUrl, nome = 'Pessoa fictícia reabertura ' + acesso.tag;
const perfil = await mkdtemp(path.join(raiz, '.local/perfil-vm-retomada-'));
const resultados = [];
const passou = texto => { resultados.push(texto); console.log('PASSOU: ' + texto); };
async function api(rota, dados, chave) {
  const resposta = await fetch(base + rota, { method: dados === undefined ? 'GET' : 'POST', headers: {
    Authorization: 'Bearer ' + acesso.adminToken, ...(dados === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...(chave ? { 'Idempotency-Key': chave } : {}) }, body: dados === undefined ? undefined : JSON.stringify(dados), signal: AbortSignal.timeout(45000) });
  assert.equal(resposta.status, 200, 'Resposta inesperada em ' + rota + ': ' + resposta.status);
  return resposta;
}
async function esperar(fn) {
  for (let n = 0; n < 120; n++) { if (await fn()) return; await new Promise(resolve => setTimeout(resolve, 500)); }
  throw new Error('A operação não concluiu dentro do tempo esperado');
}
let contexto, browserAdmin;
try {
  browserAdmin = await chromium.launch({ channel: 'chrome', headless: true });
  const admin = await browserAdmin.newContext({ acceptDownloads: true }); await admin.addCookies(acesso.adminCookies);
  const portal = await admin.newPage(); await portal.goto(base + '/portal');
  await portal.getByRole('heading', { name: 'Painel de atendimentos' }).waitFor(); passou('Portal autenticado e consultas paginadas acessíveis');
  contexto = await chromium.launchPersistentContext(perfil, { channel: 'chrome', headless: true });
  let cliente = await contexto.newPage(); await cliente.goto(base + '/cliente/index.html');
  await cliente.locator('#login [name="credencial"]').fill(acesso.cliente.credencial);
  await cliente.locator('#login [name="senha"]').fill(acesso.cliente.senha);
  await cliente.locator('#login button').click(); await cliente.locator('#cliente').waitFor({ state: 'visible' });
  await esperar(async () => (await cliente.locator('#ultima-atualizacao').innerText()) !== 'Ainda não sincronizado');
  await cliente.evaluate(async () => { await navigator.serviceWorker.ready; });
  await cliente.waitForFunction(() => Boolean(navigator.serviceWorker.controller)); passou('Login online preparou o acesso cifrado, dados e arquivos offline');
  await contexto.close();
  contexto = await chromium.launchPersistentContext(perfil, { channel: 'chrome', headless: true }); await contexto.setOffline(true);
  cliente = await contexto.newPage(); await cliente.goto(base + '/cliente/index.html');
  assert.equal(await cliente.evaluate(() => sessionStorage.getItem('mf-sessao')), null);
  await cliente.locator('#login [name="credencial"]').fill(acesso.cliente.credencial);
  await cliente.locator('#login [name="senha"]').fill(acesso.cliente.senha);
  await cliente.locator('#login button').click(); await cliente.locator('#cliente').waitFor({ state: 'visible' });
  passou('Navegador fechado e reaberto sem rede: senha local liberou o formulário');
  await cliente.locator('#ficha [name="nome"]').fill(nome);
  await cliente.locator('#ficha [name="historico"]').fill('Dados fictícios para validar reabertura do aplicativo sem rede.');
  await cliente.locator('#ficha [type="submit"]').click();
  await esperar(async () => (await cliente.locator('#total-pendentes').innerText()) === '3');
  passou('Pessoa, prontuário e atendimento salvos offline com três pendências');
  assert.ok(!(await (await api('/pessoa')).json()).some(p => p.nome === nome)); passou('Servidor não recebeu os dados antes de voltar a conexão');
  await cliente.reload(); await cliente.locator('#cliente').waitFor({ state: 'visible' });
  assert.equal(await cliente.locator('#total-pendentes').innerText(), '3'); passou('Recarregar offline preservou a ficha e a fila');
  await contexto.setOffline(false);
  await esperar(async () => (await cliente.locator('#total-pendentes').innerText()) === '0');
  const pessoas = (await (await api('/pessoa')).json()).filter(p => p.nome === nome);
  assert.equal(pessoas.length, 1); passou('Retorno da rede sincronizou automaticamente uma única pessoa');
  const atendimentos = await (await api('/atendimento/' + pessoas[0].id)).json(); assert.equal(atendimentos.length, 1);
  const id = atendimentos[0].id;
  await portal.goto(base + '/portal/atendimento/' + id);
  assert.ok((await portal.locator('main').innerText()).includes(nome)); passou('Ficha sincronizada aparece no portal administrativo');
  const download = portal.waitForEvent('download'); await portal.getByRole('link', { name: 'Baixar ficha em PDF' }).click();
  const arquivoPdf = path.join(raiz, 'docs/validacao/ficha-retomada-ficticia.pdf'); await (await download).saveAs(arquivoPdf);
  assert.equal((await readFile(arquivoPdf)).subarray(0, 5).toString(), '%PDF-'); passou('API Python gerou o PDF da nova ficha');
  const chave = anterior.emailChave;
  const estadoAntes = await (await api('/email-api/notificacoes/email/' + chave)).json(); assert.equal(estadoAntes.status, 'ENVIADO');
  const idAnterior = anterior.emailAtendimentoId ?? anterior.atendimentoId;
  const pdfAtual = Buffer.from(await (await api('/atendimento/' + idAnterior + '/pdf')).arrayBuffer());
  assert.ok(pdfAtual.equals(pdfAnterior), 'O PDF mudou; abortando o replay para não criar outra mensagem');
  const destinatario = process.env.MF_DESTINATARIO_TESTE; assert.ok(destinatario, 'Informe o destinatário autorizado do envio original');
  await api('/atendimento/' + idAnterior + '/email', { destinatario }, chave);
  const repetido = await (await api('/email-api/notificacoes/email', { destinatario, assunto: 'Ficha de atendimento MedicalField',
    arquivo: { nome: 'atendimento-' + idAnterior + '.pdf', contentType: 'application/pdf', base64: pdfAtual.toString('base64') } }, chave)).json();
  assert.equal(repetido.repetido, true);
  const estadoDepois = await (await api('/email-api/notificacoes/email/' + chave)).json();
  assert.equal(estadoDepois.messageId, estadoAntes.messageId); assert.equal(estadoDepois.atualizadoEm, estadoAntes.atualizadoEm);
  passou('Java e Node reutilizaram o envio confirmado, sem novo e-mail');
  const relatorio = { data: new Date().toISOString(), versao: '20261123.1', baseUrl: base, resultados,
    pacienteId: pessoas[0].id, atendimentoId: id, profissionalTesteId: acesso.cliente.id,
    navegadorReiniciadoSemRede: true, sincronizacaoAutomatica: true, emailsExternosNovos: 0,
    sha256Pdf: createHash('sha256').update(await readFile(arquivoPdf)).digest('hex'), dados: 'Exclusivamente fictícios' };
  await writeFile(path.join(raiz, 'docs/validacao/retomada-offline-vm.json'), JSON.stringify(relatorio, null, 2));
  console.log('RETOMADA_VM_CONCLUIDA');
} finally { await contexto?.close(); await browserAdmin?.close(); }
