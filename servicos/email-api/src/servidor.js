import { configuracao } from './configuracao.js';
import { Autenticacao } from './autenticacao.js';
import { Banco } from './banco.js';
import { EmailService, transporteSmtp } from './email.js';
import { criarApp } from './app.js';

const config = configuracao();
const banco = new Banco(config);
await banco.recuperarInterrompidos();
const transporte = transporteSmtp(config);
const app = criarApp({ banco, autenticacao: new Autenticacao(config), emails: new EmailService(banco, transporte, config.smtp.from), smtpConfigurado: Boolean(transporte) });
const servidor = app.listen(config.porta, '127.0.0.1', () => console.log(JSON.stringify({ servico: 'email-api', porta: config.porta, evento: 'iniciado' })));
for (const sinal of ['SIGTERM', 'SIGINT']) process.once(sinal, () => servidor.close(async () => { transporte?.close(); await banco.fechar(); process.exit(0); }));
