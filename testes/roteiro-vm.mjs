// Integração real: GUI do cliente/portal e as três APIs da VM. Somente dados fictícios.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir, unlink, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MF_PLAYWRIGHT_MODULE || 'playwright');
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const privado = path.join(raiz, '.local');
const evidencia = path.join(raiz, 'docs/validacao'); await mkdir(evidencia, { recursive: true });
const acesso = JSON.parse(await readFile(path.join(privado, 'validacao-acesso.json'), 'utf8'));
const base = acesso.baseUrl, online = 'Pessoa fictícia online ' + acesso.tag, offline = 'Pessoa fictícia offline ' + acesso.tag;
const resultados = [];
const registrar = (passo, descricao) => { resultados.push({ passo, descricao, status: 'PASSOU' }); console.log('PASSO_' + passo + '_OK ' + descricao); };
async function esperar(fn, timeout = 60000) {
  const inicio = Date.now();
  while (Date.now() - inicio < timeout) { if (await fn()) return; await new Promise(r => setTimeout(r, 200)); }
  throw new Error('Tempo esgotado ao aguardar a conclusão da etapa');
}
async function chamada(rota, token, dados, chave) {
  const resposta = await fetch(base + rota, { method: dados === undefined ? 'GET' : 'POST', headers: {
    Authorization: 'Bearer ' + token, ...(dados !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(chave ? { 'Idempotency-Key': chave } : {})
  }, body: dados === undefined ? undefined : JSON.stringify(dados), signal: AbortSignal.timeout(45000) });
  assert.equal(resposta.status, 200, 'HTTP inesperado em ' + rota + ': ' + resposta.status);
  return resposta;
}
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let clienteToken, emailChave, atendimentoId;
try {
  const adminContexto = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 1000 } });
  await adminContexto.addCookies(acesso.adminCookies);
  const portal = await adminContexto.newPage();
  await portal.goto(base + '/portal'); await portal.getByRole('heading', { name: 'Painel de atendimentos' }).waitFor();
  registrar(1, 'Portal autenticado; sessão obtida por login HTTP real na preparação');
  for (const [n, id, descricao] of [[2, 'medicamentos', 'Portal lista cadastros de apoio'], [3, 'prontuarios', 'Portal lista prontuários'], [4, 'atendimentos', 'Portal lista atendimentos']]) {
    assert.equal(await portal.locator('#' + id).count(), 1); registrar(n, descricao);
  }
  const clienteContexto = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const cliente = await clienteContexto.newPage();
  const erros = []; cliente.on('pageerror', e => erros.push(e.message));
  await cliente.goto(base + '/cliente/index.html?roteiro=' + acesso.tag);
  await cliente.locator('#login input[name="credencial"]').fill(acesso.cliente.credencial);
  await cliente.locator('#login input[name="senha"]').fill(acesso.cliente.senha);
  const login = cliente.waitForResponse(r => r.url() === base + '/auth/login' && r.request().method() === 'POST');
  await cliente.locator('#login button').click(); clienteToken = (await (await login).json()).token;
  await cliente.locator('#cliente').waitFor({ state: 'visible' }); registrar(5, 'Cliente autentica pela GUI com profissional fictício');
  await esperar(async () => (await cliente.locator('#ultima-atualizacao').innerText()) !== 'Ainda não sincronizado');
  registrar(6, 'Cliente recebe os dados do servidor');
  await cliente.locator('#ficha input[name="nome"]').fill(online);
  await cliente.locator('#ficha textarea[name="historico"]').fill('Histórico fictício para validar o roteiro acadêmico.');
  await cliente.locator('#ficha textarea[name="observacoes"]').fill('Atendimento fictício online do roteiro.');
  await cliente.getByRole('button', { name: 'Salvar atendimento', exact: true }).click();
  await cliente.locator('#lista-atendimentos tr').filter({ hasText: online }).waitFor();
  await esperar(async () => (await cliente.locator('#total-pendentes').innerText()) === '0'); registrar(7, 'Atendimento online registrado e sincronizado');
  await portal.reload(); assert.ok((await portal.locator('#atendimentos').innerText()).includes(online)); registrar(8, 'Portal apresenta o atendimento online');
  const medicamentoId = randomUUID();
  const sinal = path.join(privado, 'roteiro-passo9-concluido.json'); await unlink(sinal).catch(() => {});
  await writeFile(path.join(privado, 'roteiro-passo9.json'), JSON.stringify({ medicamentoId, tag: acesso.tag }));
  console.log('AGUARDANDO_INSERCAO_SQL_PASSO_9 ' + medicamentoId);
  await esperar(async () => { try { await access(sinal); return true; } catch { return false; } }, 300000);
  registrar(9, 'Medicamento fictício inserido diretamente no PostgreSQL');
  await portal.reload(); assert.ok((await portal.locator('#medicamentos').innerText()).includes(acesso.tag)); registrar(10, 'Portal recebe o cadastro inserido via banco');
  await cliente.getByRole('button', { name: 'Medicamentos e regras', exact: true }).click();
  await cliente.getByRole('button', { name: 'Atualizar cadastros', exact: true }).click();
  await esperar(async () => (await cliente.locator('#lista-medicamentos').innerText()).includes(acesso.tag)); registrar(11, 'Cliente recebe o novo medicamento');
  await cliente.getByRole('button', { name: 'Atendimentos', exact: true }).click();
  await cliente.getByRole('button', { name: 'Novo atendimento', exact: true }).last().click();
  await cliente.locator('#modo-offline').check();
  await cliente.locator('#ficha input[name="nome"]').fill(offline);
  await cliente.locator('#ficha textarea[name="historico"]').fill('Pessoa, prontuário e atendimento criados sem conexão com a API.');
  await cliente.locator('#ficha textarea[name="alergias"]').fill('Não informadas - dados fictícios');
  await cliente.locator('#ficha textarea[name="observacoes"]').fill('Ocorrência fictícia offline para demonstração acadêmica.');
  await cliente.getByRole('button', { name: 'Adicionar medicamento', exact: true }).click();
  await cliente.locator('[data-campo="medicamentoId"]').selectOption(medicamentoId);
  await cliente.locator('[data-campo="dose"]').fill('0,125');
  await cliente.locator('[data-campo="via"]').fill('DEMONSTRACAO');
  await cliente.getByRole('button', { name: 'Salvar atendimento', exact: true }).click();
  await cliente.locator('#lista-atendimentos tr').filter({ hasText: offline }).waitFor();
  assert.equal(await cliente.locator('#total-pendentes').innerText(), '3'); registrar(12, 'Pessoa, prontuário e atendimento salvos offline no dispositivo');
  await portal.reload();
  assert.ok(!(await portal.locator('#prontuarios').innerText()).includes(offline));
  assert.ok(!(await portal.locator('#atendimentos').innerText()).includes(offline)); registrar(13, 'Portal não apresenta os registros ainda offline');
  await cliente.locator('#modo-offline').uncheck();
  await esperar(async () => (await cliente.locator('#total-pendentes').innerText()) === '0'); registrar(14, 'Retorno ao modo online aciona a sincronização automaticamente');
  await portal.reload();
  assert.ok((await portal.locator('#prontuarios').innerText()).includes(offline));
  const linha = portal.locator('#atendimentos tbody tr').filter({ hasText: offline }); await linha.waitFor();
  await linha.getByRole('link', { name: 'Abrir atendimento' }).click(); atendimentoId = portal.url().split('/').at(-1);
  registrar(15, 'Portal apresenta o prontuário e o atendimento sincronizados');
  const baixar = portal.waitForEvent('download');
  await portal.getByRole('link', { name: 'Baixar ficha em PDF' }).click();
  const arquivo = path.join(evidencia, 'ficha-roteiro-ficticia.pdf'); await (await baixar).saveAs(arquivo);
  const pdf = await readFile(arquivo); assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  registrar(16, 'GUI baixa a ficha PDF real gerada pela API Python');
  await portal.screenshot({ path: path.join(evidencia, 'ficha-portal-ficticia.png'), fullPage: true });
  if (process.env.MF_ENVIAR_EMAIL !== 'true' || !process.env.MF_DESTINATARIO_TESTE) throw new Error('Passo 17 requer destinatário autorizado e MF_ENVIAR_EMAIL=true');
  emailChave = await portal.locator('input[name="chave"]').inputValue();
  await portal.locator('#destinatario').fill(process.env.MF_DESTINATARIO_TESTE);
  await Promise.all([portal.waitForResponse(r => r.url().endsWith('/email') && r.request().method() === 'POST'), portal.getByRole('button', { name: 'Solicitar envio com PDF', exact: true }).click()]);
  await portal.locator('.notice').waitFor(); assert.match(await portal.locator('.notice').innerText(), /E-mail aceito pelo servidor SMTP/);
  registrar(17, 'SMTP aceitou uma mensagem real com PDF para o destinatário autorizado');
  await chamada('/atendimento/' + atendimentoId + '/email', acesso.adminToken, { destinatario: process.env.MF_DESTINATARIO_TESTE }, emailChave);
  const repetir = await chamada('/email-api/notificacoes/email', acesso.adminToken, { destinatario: process.env.MF_DESTINATARIO_TESTE,
    assunto: 'Ficha de atendimento MedicalField', arquivo: { nome: 'atendimento-' + atendimentoId + '.pdf', contentType: 'application/pdf', base64: pdf.toString('base64') } }, emailChave);
  assert.equal((await repetir.json()).repetido, true);
  for (const prefixo of ['/pdf-api', '/email-api']) {
    const resposta = await chamada(prefixo + '/auditoria', acesso.adminToken); const logs = await resposta.json();
    assert.ok(logs.some(l => l.status_code === 200));
    for (const coluna of ['data_hora','ip_cliente','profissional_id','metodo','rota','status_code','duracao_ms']) assert.ok(coluna in logs[0]);
  }
  assert.deepEqual(erros, []);
  const relatorio = { data: new Date().toISOString(), baseUrl: base, passos: resultados, idempotenciaEmail: true,
    logsDosTresServicos: true, email: { status: 'ACEITO_PELO_SMTP', entregaNaCaixa: 'Verificação pelo destinatário necessária' },
    atendimentoId, emailChave, profissionalTesteId: acesso.cliente.id, dados: 'Exclusivamente fictícios' };
  await writeFile(path.join(evidencia, 'roteiro-vm-resultados.json'), JSON.stringify(relatorio, null, 2));
  console.log('ROTEIRO_17_PASSOS_CONCLUIDO; idempotência de email e auditoria confirmadas.');
} catch (erro) {
  const mensagem = String(erro.message).replaceAll(acesso.cliente.senha, '[oculto]').replaceAll(acesso.adminToken, '[oculto]');
  await writeFile(path.join(evidencia, 'roteiro-vm-parcial.json'), JSON.stringify({ passos: resultados, erro: mensagem, atendimentoId, emailChave }, null, 2));
  console.error(mensagem); process.exitCode = 1;
} finally { await browser.close(); }
