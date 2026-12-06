# MedicalField

Documentação Swagger: abra [docs/swagger/index.html](docs/swagger/index.html) no navegador. [Guia e contratos OpenAPI](docs/SWAGGER.md).

Projeto com três APIs autônomas: Java para cadastros, autenticação e sincronização; Python para geração de PDF; JavaScript/Node.js para envio de e-mail com anexo. O PostgreSQL central e os três serviços executam na VM da Univates. O aplicativo do socorrista usa IndexedDB no dispositivo para registrar dados offline.

| Parte | Código | Acesso na VM |
|---|---|---|
| Java e portal | `src/main/java` e `src/main/resources/templates` | https://177.44.248.45/login |
| Aplicativo do socorrista | `src/main/resources/static/cliente` | https://177.44.248.45/cliente/index.html |
| API Python de PDF | `servicos/pdf-api` | https://177.44.248.45/pdf-api/saude (Bearer) |
| API Node.js de e-mail | `servicos/email-api` | https://177.44.248.45/email-api/saude (Bearer) |

O código Java continua nas camadas `entity`, `dto`, `repository`, `service` e `controller`. Comece lendo Pessoa, PessoaDTO, PessoaRepository, PessoaService e PessoaController, nessa ordem.

No IntelliJ, abra diretamente `C:\Users\gusta\Desktop\medical-api`, a raiz do monorepo que contém este `pom.xml`, `src`, `servicos`, `docs` e o Git. As três APIs são organizadas neste mesmo repositório.

Consulte o [desenho e as tecnologias](docs/ARQUITETURA.md), a [documentação das três APIs](docs/API-SERVICOS.md) e o [roteiro dos 17 passos](docs/ROTEIRO-APRESENTACAO.md).

![Arquitetura do MedicalField](docs/ARQUITETURA.png)

Para acompanhar o código, leia o [guia de estudo e demonstração](docs/GUIA-JAVA.md). A [documentação do banco](docs/BANCO-DE-DADOS.md) descreve as tabelas e relacionamentos.

## Estudar em outro computador

Entre na sua conta do GitHub e clone o repositório privado, ou baixe o ZIP pela opção **Code**. Abra no IntelliJ a pasta que contém este `pom.xml`.

Para ler o código, comece pelo guia de estudo acima. Para compilar ou executar os testes, use JDK 21 e o Maven Wrapper incluído: `mvnw.cmd test` no Windows, ou `./mvnw test` no Linux/macOS. Os testes usam H2 e não precisam acessar o PostgreSQL da VM.

Para executar a aplicação, configure seu próprio acesso ao PostgreSQL conforme a próxima seção. As senhas, chaves, dados do banco, configurações pessoais do IntelliJ e a pasta `target` não fazem parte do repositório.

## Executar no IntelliJ

1. Abra a pasta que contém `pom.xml` e recarregue o Maven.
2. Selecione o JDK 21 e a classe `br.com.medicalfield.api.MedicalfieldApiApplication`.
3. Na configuração de execução, informe estas variáveis de ambiente:

```text
SPRING_PROFILES_ACTIVE=local
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/medicalfield
SPRING_DATASOURCE_USERNAME=medicalfield_user
DB_PASSWORD=<senha do usuário medicalfield_user>
```

4. Execute a aplicação. O perfil `local` cria/atualiza as tabelas por JPA, sem apagar os dados existentes.
5. No primeiro início local, a conta `SOCORRISTA-DEMO` é criada. A senha aleatória fica em `.local/acesso-demo.json`, ignorado pelo Git. A senha não é escrita no código nem nos logs. Reiniciar não troca a senha de uma conta existente.
6. Abra http://localhost:8080/login e entre com essa conta. O painel lista pessoas, prontuários, atendimentos, medicamentos, profissionais e regras de apoio. Clique em “Abrir atendimento” para consultar a ficha.

Por padrão, o servidor escuta em `127.0.0.1`. Na VM, o Caddy disponibiliza HTTPS para as interfaces e as três APIs. Fora do perfil local, a Java valida o esquema existente, sem criar tabelas ou conta de demonstração automaticamente.

## Registrar um atendimento durante a apresentação

Importe `docs/MedicalField.postman_collection.json` no Postman. Preencha as variáveis da coleção `credencial` e `senha` com o acesso local. Execute as requisições numeradas em ordem. O login guarda o token e prepara IDs e chaves de demonstração.

Fluxo principal:

1. `POST /auth/login`: autentica o profissional e devolve token Bearer.
2. `POST /medicamento`: cadastra um medicamento fictício (administrador).
3. `POST /pessoa`: cadastra a pessoa.
4. `POST /prontuario`: vincula o prontuário à pessoa.
5. `POST /atendimento`: registra sinais vitais, Glasgow, triagem, observações e administrações de medicamentos.
6. `GET /prontuario/{pessoaId}` e `GET /atendimento/{pessoaId}`: consultam o resultado.
7. Atualize o painel para ver o atendimento cadastrado pela API.

Os IDs são UUIDs. Para os POSTs/PUTs clínicos, o cabeçalho `Idempotency-Key` identifica a operação. Reenviar a mesma chave com o mesmo conteúdo retorna o resultado anterior sem criar outro registro. Reutilizar a chave com outro conteúdo retorna 409.

Os passos 11 e 12 da coleção esperam, respectivamente, **409** (versão antiga) e **404** (registro que ainda não foi sincronizado). Esses resultados fazem parte da demonstração.

## Exemplo de corpo de atendimento

```json
{
  "prontuarioId": "UUID_DO_PRONTUARIO",
  "ocorridoEm": "2026-11-10T12:00:00Z",
  "glasgow": 15,
  "protocoloTriagem": "START",
  "classificacao": "VERDE",
  "observacoes": "Atendimento fictício para demonstração",
  "sinaisVitais": {
    "frequenciaCardiaca": 80,
    "frequenciaRespiratoria": 18,
    "pressaoSistolica": 120,
    "pressaoDiastolica": 80,
    "saturacao": 98,
    "temperatura": 36.5,
    "glicemia": 90
  },
  "medicamentos": []
}
```

O profissional é obtido da autenticação; o cliente não escolhe outro profissional no corpo. Campos clínicos registram os valores informados, sem cálculo automático de diagnóstico ou dosagem.

## Rotas da API

Todas exigem Bearer Token, exceto `POST /auth/login`. O portal usa sessão e proteção CSRF; `/login` é a tela/rota de autenticação do portal.

| Método | Rota | Uso |
|---|---|---|
| POST | `/auth/login` | Autenticar |
| GET | `/auth/me` | Profissional autenticado |
| GET | `/auth/public-key` | Chave pública para as outras APIs |
| GET / POST | `/pessoa` | Listar/criar pessoa |
| GET / PUT | `/pessoa/{id}` | Consultar/atualizar pessoa |
| GET / POST | `/prontuario` | Listar/criar prontuário |
| GET | `/prontuario/{pessoaId}` | Prontuário da pessoa |
| PUT | `/prontuario/{id}` | Atualizar prontuário |
| GET / POST | `/atendimento` | Listar/criar atendimento |
| GET | `/atendimento/{pessoaId}` | Atendimentos da pessoa |
| GET | `/atendimento/detalhe/{id}` | Um atendimento |
| PUT | `/atendimento/{id}` | Atualizar atendimento |
| GET / POST | `/medicamento` | Consultar/criar cadastro de apoio; POST exige administrador |
| GET / POST | `/profissional` | Consultar/criar profissional; exige administrador |
| GET | `/regra` | Regras de apoio para consulta local |
| GET | `/sync` | Snapshot dos dados e cadastros para o cliente |
| POST | `/sync` | Processar operações acumuladas no cliente |
| POST | `/log` | Receber logs offline |
| GET | `/auditoria/acessos` | Logs HTTP; exige administrador |
| GET | `/auditoria/clinica` | Histórico de alterações; exige administrador |
| GET | `/atendimento/{id}/pdf` | PDF pela API de documentos |
| POST | `/atendimento/{id}/email` | Envio pela API de notificações |

## Atualização e sincronização

O JPA controla o campo `versao`, começando em zero. Para atualizar, envie a versão atual do registro. Uma versão diferente retorna HTTP 409 com o registro atual para revisão. A sincronização não sobrescreve automaticamente uma ficha alterada por outra pessoa.

`POST /sync` recebe `operacoes`. Cada item tem `operacaoId`, `id`, `tipo` (`PESSOA`, `PRONTUARIO`, `ATENDIMENTO`), `acao` (`CRIAR`, `ATUALIZAR`), `versaoBase` (na atualização) e `dados`. Envie na ordem pessoa → prontuário → atendimento. Cada operação tem sua própria transação e resultado; uma falha não impede os itens seguintes.

A coleção demonstra um lote offline simulado: o registro não existe no servidor antes do envio, aparece depois e não duplica quando reenviado. Isso valida a API; o cliente web permite repetir o fluxo pela interface com banco local e botão Online/Offline.

O campo `dados` de cada operação precisa ser um objeto JSON. Um formato inválido gera resultado de erro para aquele item; os demais continuam sendo processados. A leitura de `GET /sync` usa uma única transação para manter as referências entre as listas consistentes.

## Inserir medicamento diretamente pelo banco

Execute no Query Tool do banco `medicalfield` no pgAdmin:

```sql
INSERT INTO medicamento (id, nome, apresentacao, unidade, ativo)
VALUES (gen_random_uuid(), 'Medicamento fictício inserido pelo banco', 'Apresentação fictícia', 'unidade', true);
```

Depois consulte `GET /medicamento`, `GET /sync` ou atualize o painel. Isso corresponde à parte do roteiro em que o cadastro de apoio é alterado no servidor.

## PDF e e-mail

Os serviços Python e Node.js estão implementados em `servicos`, com autenticação própria e logs de cada requisição no PostgreSQL. A Java monta a ficha registrada, solicita o documento à Python e encaminha o anexo ao serviço Node.js. O portal oferece os botões de download e envio.

- Python: `PDF_API_URL`, padrão `http://127.0.0.1:8001`. Recebe `POST /documentos/ficha` com a ficha em JSON e retorna bytes de PDF.
- Node.js: `EMAIL_API_URL`, padrão `http://127.0.0.1:3001`. Recebe `POST /notificacoes/email`, Bearer Token e `Idempotency-Key`. JSON contém `destinatario`, `assunto` e `arquivo` com `nome`, `contentType` e `base64`.
- A API Node persiste a chave de idempotência e o resultado SMTP para impedir reenvios duplicados. A resposta indica aceitação pelo servidor de e-mail, sem comprovar leitura ou entrega na caixa de entrada.
- A chave pública fica na pasta `.medicalfield/keys` do usuário, ou no diretório configurado em `app.jwt.key-directory`. Somente a pública deve ser compartilhada com as outras APIs.

## Testes e estudo

`mvnw.cmd test` usa banco H2 isolado nos testes da API. Os testes cobrem autenticação, permissões, cadastro de pessoa, prontuário e atendimento, versões, reenvios simultâneos, logs, portal/CSRF e os contratos HTTP de PDF/e-mail com servidores locais simulados.

Os seis padrões estão aplicados: Repository nos repositórios JPA; Strategy na política de versões; Observer nos eventos de acesso; Adapter no cliente HTTP externo; Facade na sincronização; Builder na montagem da ficha.

O [roteiro de apresentação](docs/ROTEIRO-APRESENTACAO.md) segue os 17 passos do enunciado. Os resultados das execuções ficam em `docs/validacao`. Os serviços e seus processos são independentes; o JavaScript da interface não é contado como uma quarta API.

Testes dos componentes:

```text
mvnw.cmd test
node --test src/test/js/cliente.test.mjs src/test/js/validacao.test.mjs
cd servicos/pdf-api
python -m pytest -q
cd ../email-api
npm test
```

Os testes das APIs externas usam dados, autenticação e SMTP de teste. Os scripts opcionais em `testes` validam a implantação real; o envio externo depende de configuração privada e autorização do destinatário.

No Postman, a coleção inclui os três serviços. O envio real fica desativado por padrão: preencha `destinatario` e altere `enviarEmail` para `true` somente quando quiser enviar a mensagem. Repetir a mesma chave de envio não cria outro e-mail.


## Aplicativo do socorrista

O cliente web está em /cliente/index.html, servido pela Java, com formulários, IndexedDB, botão Online/Offline, fila e revisão de conflitos. Consulte o [guia do cliente](docs/CLIENTE-SOCORRISTA.md). Alterações nos arquivos da interface são distribuídas pelo JAR e pelo mecanismo de atualização do aplicativo.


## Reconexao e acesso direto a VM

O cliente retenta o envio quando o servidor volta a ficar acessível e distingue a rede da disponibilidade da API. O acesso HTTPS está instalado e os serviços `medicalfield`, `medicalfield-pdf`, `medicalfield-email` e `medicalfield-https` ficam habilitados para iniciar com a VM. No uso normal, abra os links, sem manter um túnel SSH. Consulte [o acesso à VM](docs/ACESSO-VM.md).
