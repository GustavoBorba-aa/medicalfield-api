import { createHash } from 'node:crypto';
import nodemailer from 'nodemailer';
import { ErroHttp } from './erro.js';

export function validarPedido(dados, chave) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chave ?? '')) throw new ErroHttp(400, 'Informe Idempotency-Key como UUID');
  const destinatario = typeof dados?.destinatario === 'string' ? dados.destinatario.trim() : null;
  if (typeof destinatario !== 'string' || destinatario.length > 254 || !/^[^\s@<>,;"\r\n]+@[^\s@<>,;"\r\n]+\.[^\s@<>,;"\r\n]+$/.test(destinatario)) throw new ErroHttp(400, 'Informe um único endereço de e-mail válido');
  const assunto = dados.assunto ?? 'Ficha de atendimento MedicalField';
  if (typeof assunto !== 'string' || !assunto.trim() || assunto.length > 160 || /[\r\n]/.test(assunto)) throw new ErroHttp(400, 'Assunto inválido');
  const arquivo = dados.arquivo;
  if (!arquivo || typeof arquivo.nome !== 'string' || arquivo.nome.length > 180 || !/^[a-zA-Z0-9_.-]+\.pdf$/i.test(arquivo.nome) || arquivo.contentType !== 'application/pdf') throw new ErroHttp(400, 'Informe o nome e o tipo do anexo PDF');
  if (typeof arquivo.base64 !== 'string' || arquivo.base64.length > 14 * 1024 * 1024) throw new ErroHttp(413, 'O anexo excede o limite permitido');
  const pdf = Buffer.from(arquivo.base64, 'base64');
  if (pdf.toString('base64') !== arquivo.base64 || pdf.length > 10 * 1024 * 1024 || pdf.subarray(0, 5).toString() !== '%PDF-') throw new ErroHttp(400, 'Anexo PDF inválido');
  const hashArquivo = createHash('sha256').update(pdf).digest('hex');
  const hash = createHash('sha256').update(JSON.stringify({ destinatario, assunto, nome: arquivo.nome, hashArquivo })).digest('hex');
  return { destinatario, assunto, nome: arquivo.nome, pdf, hash };
}

export function transporteSmtp(config) {
  const s = config.smtp;
  if (!s.host || !s.user || !s.password || !s.from) return null;
  return nodemailer.createTransport({ host: s.host, port: s.port, secure: s.secure, requireTLS: !s.secure,
    auth: { user: s.user, pass: s.password.replace(/\s/g, '') }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
    tls: { minVersion: 'TLSv1.2' }, disableFileAccess: true, disableUrlAccess: true });
}

export class EmailService {
  constructor(banco, transporte, remetente) { this.banco = banco; this.transporte = transporte; this.remetente = remetente; }
  async enviar(profissional, chave, dados) {
    const pedido = validarPedido(dados, chave);
    if (!this.transporte) throw new ErroHttp(503, 'O envio SMTP ainda não foi configurado no servidor');
    const reserva = await this.banco.reservar(profissional.id, chave, pedido.hash, pedido.destinatario, pedido.assunto);
    if (!reserva.novo) return this.resposta(reserva.registro, true);
    const messageId = `<medicalfield-${profissional.id}-${chave}@${this.remetente.split('@').at(-1)}>`;
    let resultado;
    try {
      resultado = await this.transporte.sendMail({ from: this.remetente, to: pedido.destinatario, subject: pedido.assunto, messageId,
        text: 'Segue em anexo a ficha de atendimento registrada no MedicalField.',
        attachments: [{ filename: pedido.nome, content: pedido.pdf, contentType: 'application/pdf' }], disableFileAccess: true, disableUrlAccess: true });
      if (!resultado.accepted?.length || resultado.rejected?.length) throw Object.assign(new Error('Destinatário recusado'), { code: 'EENVELOPE' });
    } catch (erro) {
      // Falhas antes da entrega ao SMTP podem ser repetidas; uma queda durante DATA é ambígua.
      const segura = ['EAUTH', 'EENVELOPE', 'ECONNECTION', 'EDNS', 'ETLS'].includes(erro.code) || ['CONN', 'EHLO', 'HELO', 'AUTH', 'MAIL FROM', 'RCPT TO'].includes(erro.command);
      const estado = segura ? 'FALHA' : 'INCERTO';
      await this.banco.finalizar(profissional.id, chave, estado, null, String(erro.code ?? 'SMTP').slice(0, 50));
      throw new ErroHttp(502, segura ? 'O servidor SMTP recusou o envio. Confira a configuração e tente novamente com a mesma chave.'
        : 'Não foi possível confirmar se o SMTP recebeu a mensagem. Confira o destinatário e a auditoria antes de reenviar.');
    }
    await this.banco.finalizar(profissional.id, chave, 'ENVIADO', resultado.messageId ?? messageId);
    return this.resposta({ estado: 'ENVIADO', message_id: resultado.messageId ?? messageId }, false);
  }
  resposta(registro, repetido = false) {
    return { status: registro.estado, messageId: registro.message_id, repetido, mensagem: 'E-mail aceito pelo servidor SMTP com a ficha em anexo' };
  }
}
