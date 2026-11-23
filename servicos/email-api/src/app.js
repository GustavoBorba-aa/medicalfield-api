import express from 'express';
import { performance } from 'node:perf_hooks';
import { ErroHttp } from './erro.js';

export function criarApp({ autenticacao, banco, emails, smtpConfigurado }) {
  const app = express();
  app.disable('x-powered-by'); app.set('trust proxy', 'loopback');
  app.use((req, res, next) => {
    const inicio = performance.now(), dataHora = new Date().toISOString();
    res.set('Cache-Control', 'no-store'); res.set('X-Content-Type-Options', 'nosniff');
    res.on('finish', () => {
      const registro = { servico: 'email-api', dataHora, ipCliente: req.ip, profissionalId: req.profissional?.id ?? null,
        metodo: req.method, rota: req.path.slice(0, 512), statusCode: res.statusCode, duracaoMs: Math.round(performance.now() - inicio) };
      console.log(JSON.stringify(registro));
      banco.registrarLog(registro).catch(() => console.error('Não foi possível consolidar o log de e-mail no PostgreSQL; registro preservado no journal'));
    });
    next();
  });
  app.use(async (req, res, next) => { req.profissional = await autenticacao.autenticar(req.get('Authorization')); next(); });
  app.use(express.json({ limit: '15mb' }));
  app.get('/saude', (req, res) => res.json({ servico: 'email-api', linguagem: 'JavaScript / Node.js', status: 'ok', smtpConfigurado }));
  app.get('/auditoria', async (req, res) => {
    if (!req.profissional.administrador) throw new ErroHttp(403, 'Consulta de auditoria permitida somente ao administrador');
    res.json(await banco.listarLogs());
  });
  app.post('/notificacoes/email', async (req, res) => res.status(200).json(await emails.enviar(req.profissional, req.get('Idempotency-Key'), req.body)));
  app.get('/notificacoes/email/:chave', async (req, res) => {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.chave)) throw new ErroHttp(400, 'Chave inválida');
    const registro = await banco.consultar(req.profissional.id, req.params.chave);
    res.json({ chave: registro.chave, status: registro.estado, messageId: registro.message_id, atualizadoEm: registro.atualizado_em });
  });
  app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));
  app.use((erro, req, res, next) => {
    const status = erro instanceof ErroHttp ? erro.status : erro.type === 'entity.too.large' ? 413 : erro.type === 'entity.parse.failed' ? 400 : 500;
    res.status(status).json({ erro: erro instanceof ErroHttp ? erro.message : status === 413 ? 'Requisição excedeu o limite permitido' : status === 400 ? 'Envie um objeto JSON válido' : 'Não foi possível concluir a solicitação' });
  });
  return app;
}
