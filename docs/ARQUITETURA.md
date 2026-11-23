# Arquitetura do MedicalField

![Arquitetura MedicalField](ARQUITETURA.svg)

## Componentes executados

| Componente | Tecnologia | Responsabilidade |
|---|---|---|
| API principal | Java 21, Spring Boot, JPA, Spring Security | Cadastro/consulta clínica, profissionais, JWT, sincronização, idempotência, conflitos e auditoria |
| Portal administrativo | Thymeleaf servido pela Java | Autenticar administrador, consultar cadastros e fichas, baixar PDF e solicitar e-mail |
| Cliente do socorrista | HTML, CSS, JavaScript, PWA/Service Worker, IndexedDB | Formulário, banco embarcado, simulador de rede, fila, retomada de envio e revisão de erros/conflitos |
| API de documentos | Python, FastAPI, Uvicorn, ReportLab, PyJWT | Receber ficha autenticada e gerar PDF preservando os valores |
| API de notificações | JavaScript/Node.js, Express, jose, Nodemailer, pg | Enviar PDF via SMTP com TLS e persistir o controle de reenvios |
| Banco central | PostgreSQL | Cadastros, dados clínicos, auditorias e controle de envios |
| Entrada HTTPS | Caddy | TLS, acesso público e encaminhamento às três APIs |
| Inicialização | systemd | Manter os quatro processos ativos independentemente do terminal SSH |

Os três serviços de negócio possuem processos, portas, dependências e código separados. Compartilham o PostgreSQL central e o mecanismo de autenticação. Cada API valida o token; Python e Node.js também confirmam na Java se o profissional continua ativo. Só a chave pública é entregue aos serviços externos.

A interface JavaScript do socorrista é um cliente. A terceira linguagem de backend é JavaScript executado pelo Node.js na API de e-mail.

## Caminho de uma ficha

1. O cliente autentica o profissional e recebe os cadastros.
2. Uma transação IndexedDB salva pessoa, prontuário, atendimento, operações da fila e eventos locais.
3. Sem conexão, os dados ficam no dispositivo; o portal consulta apenas o que chegou ao servidor.
4. Ao voltar a conexão, o cliente envia as operações na ordem de dependência.
5. A Java confirma cada operação, registra o profissional e rejeita versões antigas para revisão explícita.
6. O cliente só retira uma operação da fila depois da confirmação e recebe o snapshot central.
7. Na exportação, a Java monta a ficha e chama a Python com um token válido.
8. No envio por e-mail, a Java encaminha os bytes do PDF à Node.js. A Node reserva a chave no PostgreSQL antes de chamar o SMTP.

## Padrões de projeto

| Padrão | Aplicação concreta |
|---|---|
| Repository | Repositórios JPA da Java; acesso local/remoto isolado no cliente; SQL de envios separado da rota Node |
| Strategy | Política `RejeitarVersaoAntiga` para concorrência; conflito não é mesclado silenciosamente |
| Observer | Mudanças de rede acionam a fila; eventos de acesso disparam a auditoria Java |
| Adapter | `ExternalServiceClient` adapta os contratos HTTP de PDF/e-mail; Nodemailer adapta o envio SMTP |
| Facade | `SincronizacaoFacade` coordena os services de cadastro e a sincronização |
| Builder | `FichaAtendimento.Builder` monta os dados do documento a partir do atendimento registrado |

## Limites da operação offline

O primeiro login e a preparação do aplicativo precisam de internet. Depois disso, o cliente mantém a ficha e as pendências localmente e pode reabrir o perfil sem rede, usando a senha da última entrada online. O acesso persistente usa AES-GCM e PBKDF2; não armazena a senha nem o token em texto. Autenticação inicial, consulta de dados ainda não recebidos, geração de PDF e envio de e-mail precisam do servidor. Um token expirado exige renovar o acesso quando houver rede; os registros locais continuam disponíveis.

Esse fluxo cobre o roteiro do enunciado: autenticar e receber dados primeiro, registrar sem rede e sincronizar depois. Não há cálculo automático de diagnóstico, protocolo ou dosagem.
