# APIs do MedicalField

São três processos autônomos na VM: Java/Spring Boot, Python/FastAPI e JavaScript/Node.js. O aplicativo web e o portal administrativo são servidos pela Java. O JavaScript da interface é separado da API Node.js de e-mail.

## Acesso e autenticação

Base pública: `https://177.44.248.45`. O HTTPS encaminha as requisições aos processos internos, sem publicar as portas 8080, 8001 ou 3001.

Obtenha o token em `POST /auth/login`, com `{"credencial":"SUA_CREDENCIAL","senha":"SUA_SENHA"}`. Nas demais chamadas envie `Authorization: Bearer TOKEN`. A Java assina tokens RS256. Python e Node.js conferem assinatura, emissor, público, validade e o profissional ativo em `/auth/me`. Somente a chave pública é compartilhada com esses serviços.

Todas as rotas de negócio e as rotas técnicas dos três serviços exigem autenticação. Os arquivos públicos do cliente carregam a tela de login e a interface offline; não fornecem os dados clínicos sem autenticação. O portal usa sessão administrativa e CSRF.

## Java: cadastros e sincronização

| Método | Rota | Função |
|---|---|---|
| POST | `/auth/login` | Autenticar o profissional; única rota de API sem Bearer |
| GET | `/auth/me` | Perfil ativo autenticado |
| GET | `/auth/public-key` | Chave pública, com autenticação |
| GET/POST | `/pessoa` | Listar/criar pessoas |
| GET/PUT | `/pessoa/{id}` | Consultar/alterar pessoa |
| GET/POST | `/prontuario` | Listar/criar prontuários |
| GET | `/prontuario/{pessoaId}` | Prontuário da pessoa |
| PUT | `/prontuario/{id}` | Alterar prontuário |
| GET/POST | `/atendimento` | Listar/criar atendimentos |
| GET | `/atendimento/{pessoaId}` | Atendimentos da pessoa |
| GET | `/atendimento/detalhe/{id}` | Um atendimento pelo seu identificador |
| PUT | `/atendimento/{id}` | Alterar atendimento |
| GET/POST | `/medicamento` | Consultar/cadastrar medicamento; cadastro exige administrador |
| PUT | `/medicamento/{id}` | Corrigir nome, apresentação, unidade e, opcionalmente, `ativo`; exige administrador |
| DELETE | `/medicamento/{id}` | Inativar no catálogo e devolver o registro com `ativo=false`; exige administrador |
| GET/POST | `/profissional` | Consultar/cadastrar profissionais; cadastro exige administrador |
| GET/POST | `/sync` | Receber dados e enviar a fila de operações offline |
| POST | `/log` | Consolidar eventos locais sem duplicá-los |
| GET | `/atendimento/{id}/pdf` | Montar a ficha e obter o PDF na API Python |
| POST | `/atendimento/{id}/email` | Gerar o PDF e enviá-lo pela API Node.js |

POST/PUT clínicos e solicitação de e-mail usam `Idempotency-Key: UUID`. Repetir a mesma chave e conteúdo devolve o resultado anterior; alterar o conteúdo da mesma chave retorna 409. Alterações usam `versao`; uma versão antiga retorna 409 para revisão.

O envio Java de e-mail recebe `{"destinatario":"destinatario@example.com"}`. A Java busca os dados autenticados, gera o documento e encaminha o anexo. A resposta de sucesso significa que o SMTP aceitou a mensagem, não comprovação de leitura ou entrega na caixa de entrada.

O controle persistente do envio fica na API Node.js, que recebe a mesma `Idempotency-Key` em todas as tentativas. As chamadas remotas de PDF e SMTP ficam fora de transações Java, evitando manter conexões de banco ocupadas durante a comunicação HTTP. O portal pagina suas consultas em grupos de 20 registros; as rotas REST e o snapshot de sincronização preservam os contratos documentados.

No catálogo de medicamentos, `DELETE /medicamento/{id}` faz inativação lógica, com resposta 200 e o registro atualizado. As referências dos atendimentos são preservadas. `PUT /medicamento/{id}` recebe nome, apresentação e unidade; `ativo` é opcional e, quando omitido, mantém a situação atual. Use `ativo=true` para reativar. Edição e inativação registram o profissional e os valores anterior/posterior na auditoria. Novas administrações de itens inativos são recusadas; administrações históricas idênticas podem ser mantidas ao corrigir outros campos da ficha.

## Python: documentos

Base pública: `/pdf-api`. Internamente: `http://127.0.0.1:8001`.

| Método | Rota pública | Resultado |
|---|---|---|
| GET | `/pdf-api/saude` | Identificação e estado do serviço, autenticado |
| POST | `/pdf-api/documentos/ficha` | PDF para download |
| GET | `/pdf-api/auditoria` | Últimos 100 acessos deste serviço; administrador |

O corpo de geração contém `pessoa`, `prontuario`, `atendimento` e `profissional`. Exemplo completo: `docs/exemplos/ficha-ficticia.json`. A resposta tem `Content-Type: application/pdf` e `Content-Disposition: attachment`.

O PDF preserva nomes, documentos, alergias, histórico, triagem, Glasgow, sinais vitais, medicamentos/doses, observações e profissional responsável. Datas do atendimento são identificadas em UTC. Não calcula diagnóstico, triagem ou doses. O documento suporta várias páginas e mantém os decimais sem arredondamento. A mesma ficha gera os mesmos bytes para permitir reenvio idempotente de e-mail.

Limite da requisição: 2 MB. JSON inválido retorna 400; ficha com campos inválidos retorna 422; autenticação inválida retorna 401; autenticação central indisponível retorna 503.

## Node.js: envio por e-mail

Base pública: `/email-api`. Internamente: `http://127.0.0.1:3001`.

| Método | Rota pública | Resultado |
|---|---|---|
| GET | `/email-api/saude` | Estado do serviço e indicação de SMTP configurado |
| POST | `/email-api/notificacoes/email` | Enviar um PDF anexado; exige Idempotency-Key |
| GET | `/email-api/notificacoes/email/{chave}` | Consultar o próprio envio |
| GET | `/email-api/auditoria` | Últimos 100 acessos deste serviço; administrador |

```json
{
  "destinatario": "destinatario@example.com",
  "assunto": "Ficha de atendimento MedicalField",
  "arquivo": {
    "nome": "atendimento-ID.pdf",
    "contentType": "application/pdf",
    "base64": "BASE64_DO_PDF"
  }
}
```

O remetente vem da configuração privada do servidor. O serviço aceita um destinatário e um PDF de até 10 MB, sem buscar anexos em URLs ou caminhos enviados pelo cliente. Usa SMTP com TLS e validação de certificado. Senhas não são gravadas no código, no Postman ou nos logs.

A reserva da chave e do hash é persistida em `email_envio` no PostgreSQL. Os estados são PROCESSANDO, ENVIADO, FALHA e INCERTO. Um envio confirmado é reutilizado; um conteúdo diferente com a mesma chave gera 409. Quando a conexão cai após o SMTP possivelmente aceitar a mensagem, o serviço mantém INCERTO e bloqueia o reenvio automático para evitar duplicação. Consulte a caixa do destinatário e a auditoria antes de uma nova solicitação.

## Auditoria

| Método | Rota | Conteúdo e acesso |
|---|---|---|
| GET | `/auditoria/acessos` | Últimos 200 acessos Java; administrador |
| GET | `/auditoria/clinica` | Últimas 200 alterações de dados, com antes/depois; administrador |
| GET | `/auditoria/offline` | Últimos 200 eventos locais já recebidos pelo servidor; administrador |

A aba Auditoria do aplicativo consulta essas rotas e as auditorias das APIs externas. Os filtros e a paginação atuam sobre os registros recentes carregados; resultados administrativos não são persistidos no IndexedDB.

A Java persiste os acessos em `log_acesso`. Python e Node.js usam `servico_log_acesso`, diferenciados pelo campo `servico`, e também escrevem metadados no journal dos respectivos serviços. Cada registro contém data/hora, IP, profissional autenticado, método, rota, status e duração em milissegundos. Acessos 401/403 e falhas de validação também são registrados. Não se registram tokens, senhas, corpo da ficha ou conteúdo do PDF nos logs de acesso.

## Execução e dependências

Java: JDK 21 e Maven Wrapper. Python: ambiente virtual e `requirements.txt`. Node.js: `npm ci`, usando `package-lock.json`. Consulte `docs/ACESSO-VM.md` e as unidades systemd em `docs/deploy`.

Testes isolados não enviam e-mails externos. O teste real de envio depende da configuração privada de SMTP e de um destinatário autorizado.
