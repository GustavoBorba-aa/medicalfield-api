import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, generateKeyPairSync } from 'node:crypto';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { SignJWT } from 'jose';
import nodemailer from 'nodemailer';
import { SMTPServer } from 'smtp-server';
import { Autenticacao } from '../src/autenticacao.js';
import { EmailService } from '../src/email.js';
import { criarApp } from '../src/app.js';
import { ErroHttp } from '../src/erro.js';

let privada, config;
const perfil = { id: randomUUID(), credencial: 'SOCORRISTA-TESTE', ativo: true, administrador: true };
before(async () => {
  const par = generateKeyPairSync('rsa', { modulusLength: 2048 }); privada = par.privateKey;
  const pasta = await mkdtemp(path.join(tmpdir(), 'medicalfield-email-test-'));
  const publica = path.join(pasta, 'public.pem'); await writeFile(publica, par.publicKey.export({ type: 'spki', format: 'pem' }));
  config = { chavePublica: publica, issuer: 'medicalfield', audience: 'medicalfield' };
});
async function token(opcoes = {}) {
  return new SignJWT({ credencial: perfil.credencial }).setProtectedHeader({ alg: 'RS256' }).setSubject(perfil.id)
    .setIssuer(opcoes.issuer ?? 'medicalfield').setAudience(opcoes.audience ?? 'medicalfield').setIssuedAt().setExpirationTime(opcoes.exp ?? '1h').sign(privada);
}
function pedido() {
  return { destinatario: 'destinatario@example.invalid', assunto: 'Ficha fictícia de teste',
    arquivo: { nome: 'atendimento-teste.pdf', contentType: 'application/pdf', base64: Buffer.from('%PDF-1.4\nFicha fictícia\n%%EOF').toString('base64') } };
}
class BancoMemoria {
  registros = new Map(); logs = [];
  async registrarLog(log) { this.logs.push(log); }
  async listarLogs() { return this.logs; }
  async consultar(id, chave) { const item = this.registros.get(id + chave); if (!item) throw new ErroHttp(404, 'Envio não encontrado'); return item; }
  async reservar(id, chave, hash) {
    const existente = this.registros.get(id + chave);
    if (existente) {
      if (existente.hash_requisicao !== hash) throw new ErroHttp(409, 'Chave reutilizada com dados diferentes');
      if (existente.estado === 'ENVIADO') return { novo: false, registro: existente };
      if (existente.estado !== 'FALHA') throw new ErroHttp(409, 'Envio em processamento ou incerto');
    }
    const registro = { chave, hash_requisicao: hash, estado: 'PROCESSANDO' }; this.registros.set(id + chave, registro);
    return { novo: true, registro };
  }
  async finalizar(id, chave, estado, message_id, erro_codigo) { Object.assign(this.registros.get(id + chave), { estado, message_id, erro_codigo }); }
}
async function cenario(transporte = { async sendMail() { return { accepted: ['destinatario@example.invalid'], rejected: [], messageId: '<ficticio@test.invalid>' }; } }) {
  const banco = new BancoMemoria();
  const auth = new Autenticacao(config, async () => ({ ...perfil }));
  const app = criarApp({ autenticacao: auth, banco, emails: new EmailService(banco, transporte, 'remetente@example.invalid'), smtpConfigurado: Boolean(transporte) });
  const servidor = app.listen(0, '127.0.0.1'); await new Promise(resolve => servidor.once('listening', resolve));
  const url = 'http://127.0.0.1:' + servidor.address().port;
  const bearer = await token();
  return { banco, auth, url, async fechar() { await new Promise(resolve => servidor.close(resolve)); },
    async enviar(dados = pedido(), chave = randomUUID(), authorization = 'Bearer ' + bearer) {
      return fetch(url + '/notificacoes/email', { method: 'POST', headers: { Authorization: authorization, 'Content-Type': 'application/json', 'Idempotency-Key': chave }, body: JSON.stringify(dados) });
    } };
}

test('rotas exigem autenticação e geram auditoria também no 401', async () => {
  const c = await cenario(); try {
    assert.equal((await fetch(c.url + '/saude')).status, 401);
    assert.equal(c.banco.logs.at(-1).statusCode, 401); assert.equal(c.banco.logs.at(-1).profissionalId, null);
    for (const campo of ['dataHora', 'ipCliente', 'metodo', 'rota', 'duracaoMs']) assert.ok(campo in c.banco.logs.at(-1));
  } finally { await c.fechar(); }
});
test('tokens expirados ou de outro emissor/público são recusados', async () => {
  const c = await cenario(); try {
    for (const opcoes of [{ exp: 1 }, { issuer: 'outro' }, { audience: 'outro' }]) assert.equal((await c.enviar(pedido(), randomUUID(), 'Bearer ' + await token(opcoes))).status, 401);
  } finally { await c.fechar(); }
});
test('profissional desativado é recusado mesmo com token válido', async () => {
  const c = await cenario(); c.auth.consultar = async () => ({ ...perfil, ativo: false });
  try { assert.equal((await c.enviar()).status, 401); } finally { await c.fechar(); }
});
test('anexo inválido e destinatário com injeção de cabeçalho retornam 400', async () => {
  const c = await cenario(); try {
    assert.equal((await c.enviar({ ...pedido(), destinatario: 'a@test.invalid\r\nBcc: outro@test.invalid' })).status, 400);
    const dados = pedido(); dados.arquivo.base64 = 'dGVzdGU='; assert.equal((await c.enviar(dados)).status, 400);
  } finally { await c.fechar(); }
});
test('SMTP ausente retorna 503 sem registrar um envio concluído', async () => {
  const c = await cenario(null); try { assert.equal((await c.enviar()).status, 503); assert.equal(c.banco.registros.size, 0); } finally { await c.fechar(); }
});
test('repetir a mesma chave não envia outra mensagem e corpo diferente gera 409', async () => {
  let quantidade = 0;
  const c = await cenario({ async sendMail() { quantidade++; return { accepted: ['destinatario@example.invalid'], messageId: '<teste@local.invalid>' }; } });
  try {
    const chave = randomUUID(); assert.equal((await c.enviar(pedido(), chave)).status, 200);
    assert.equal((await c.enviar(pedido(), chave)).status, 200); assert.equal(quantidade, 1);
    assert.equal((await c.enviar({ ...pedido(), assunto: 'Outro assunto' }, chave)).status, 409);
  } finally { await c.fechar(); }
});
test('solicitações concorrentes usam uma única reserva de envio', async () => {
  let liberar, quantidade = 0;
  const espera = new Promise(resolve => { liberar = resolve; });
  const c = await cenario({ async sendMail() { quantidade++; await espera; return { accepted: ['destinatario@example.invalid'], messageId: '<teste@local.invalid>' }; } });
  try {
    const chave = randomUUID(), primeira = c.enviar(pedido(), chave);
    while (!quantidade) await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal((await c.enviar(pedido(), chave)).status, 409); liberar(); assert.equal((await primeira).status, 200); assert.equal(quantidade, 1);
  } finally { liberar(); await c.fechar(); }
});
test('falha depois do DATA permanece incerta e impede reenvio automático', async () => {
  const c = await cenario({ async sendMail() { throw Object.assign(new Error('Timeout'), { code: 'ETIMEDOUT', command: 'DATA' }); } });
  try {
    const chave = randomUUID(); assert.equal((await c.enviar(pedido(), chave)).status, 502);
    assert.equal(c.banco.registros.values().next().value.estado, 'INCERTO'); assert.equal((await c.enviar(pedido(), chave)).status, 409);
  } finally { await c.fechar(); }
});
test('servidor SMTP recebe MIME com destinatário e PDF real anexado', async () => {
  let mensagem;
  const smtp = new SMTPServer({ authOptional: true, disabledCommands: ['STARTTLS'], onData(stream, session, callback) {
    const partes = []; stream.on('data', p => partes.push(p)); stream.on('end', () => { mensagem = Buffer.concat(partes).toString(); callback(); });
  } });
  await new Promise(resolve => smtp.listen(0, '127.0.0.1', resolve));
  const transporte = nodemailer.createTransport({ host: '127.0.0.1', port: smtp.server.address().port, secure: false, ignoreTLS: true });
  const c = await cenario(transporte);
  try {
    assert.equal((await c.enviar()).status, 200);
    assert.match(mensagem, /To: destinatario@example\.invalid/); assert.match(mensagem, /filename=atendimento-teste\.pdf|filename="atendimento-teste\.pdf"/);
    assert.ok(mensagem.includes(pedido().arquivo.base64));
  } finally { await c.fechar(); transporte.close(); await new Promise(resolve => smtp.close(resolve)); }
});
