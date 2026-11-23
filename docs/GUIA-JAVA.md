# Como estudar e demonstrar a API Java

Comece pelo fluxo de uma pessoa até um atendimento. Autenticação, logs e sincronização dão suporte a esse fluxo; podem ser estudados depois.

## 1. Executar

Abra o módulo `medicalfield-api` no IntelliJ, use o Java 21 e execute `MedicalfieldApiApplication` com o perfil `local`. As variáveis do PostgreSQL estão descritas no README. Esse perfil atualiza as tabelas existentes sem apagar os registros.

Use a credencial profissional e a senha configuradas no seu ambiente. As senhas ficam em arquivos privados fora do Git; não há senha de demonstração no código. Para testar a implantação atual, abra os links HTTPS descritos em `ACESSO-VM.md`.

## 2. Criar um atendimento pelo Postman

Importe `MedicalField.postman_collection.json`, desta mesma pasta. Em **Variables**, preencha `credencial` e `senha` na coleção importada.

Execute as primeiras cinco requisições, em ordem:

| Passo | Requisição | Resultado |
|---|---|---|
| 01 | Login | Recebe o token; a coleção o guarda para as próximas chamadas. |
| 02 | Criar medicamento fictício | Prepara um cadastro de apoio para a demonstração. |
| 03 | Criar pessoa | Salva os dados de identificação do paciente. |
| 04 | Criar prontuário | Liga alergias e histórico à pessoa. |
| 05 | Registrar atendimento | Liga triagem, sinais vitais e medicamentos ao prontuário. |

Os dados da coleção são fictícios. Os IDs e as chaves de operação são gerados no passo 01. Execute o login novamente quando quiser começar outra demonstração.

Depois execute as consultas 06 e 07. Abra `http://localhost:8080/login`, entre com a mesma conta e veja o atendimento no painel administrativo.

O portal permite consultar os registros. O cliente do socorrista está em /cliente/index.html; consulte CLIENTE-SOCORRISTA.md para o roteiro com banco local e botão Online/Offline.

## 3. Seguir o caminho no código

Use primeiro estes arquivos dentro de `src/main/java/br/com/medicalfield/api`:

1. `entity/Pessoa.java`: objeto que representa uma linha da tabela `pessoa`.
2. `dto/PessoaDTO.java`: campos recebidos no JSON e suas validações.
3. `repository/PessoaRepository.java`: o JPA fornece `save`, `findAll` e `findById`.
4. `service/PessoaService.java`: regras de criação, consulta e atualização.
5. `controller/PessoaController.java`: rotas que recebem as requisições HTTP e chamam o service.

Ao receber `POST /pessoa`, o Spring converte o JSON em `PessoaDTO`. O controller pede a criação ao service. O service monta a entidade, o repository grava no PostgreSQL e a resposta retorna o registro salvo.

Repita essa leitura com `Prontuario` e `Atendimento`. Em `AtendimentoService`, observe que o prontuário precisa existir e que o profissional vem do login. A lista de medicamentos pertence ao atendimento.

## 4. Entender reenvios e versões

- **Idempotency-Key:** UUID enviado no cabeçalho dos POSTs e PUTs clínicos. Uma tentativa de reenviar a mesma operação usa a mesma chave e o mesmo corpo. A API devolve a resposta anterior e não duplica o cadastro.
- **versao:** número controlado pelo JPA, começando em zero. Para um PUT, envie a versão que foi consultada. Se outra operação já alterou o registro, a API retorna 409 para revisão.
- **POST /sync:** recebe a fila do cliente, na ordem pessoa, prontuário e atendimento. A resposta contém o resultado de cada operação. Leia cada resultado mesmo quando o HTTP do lote for 200.
- **GET /sync:** recebe do servidor os cadastros e registros atuais. Todas as listas são lidas na mesma transação.

Os passos 11 e 12 do Postman demonstram respostas esperadas 409 e 404. Os passos seguintes simulam o envio de um lote offline, incluindo um reenvio sem duplicação. Essa simulação verifica o servidor; o cliente web usa IndexedDB e fila local para executar o fluxo pela interface.

## 5. Padrões de projeto no módulo Java

| Padrão | Arquivo ou pacote | Função |
|---|---|---|
| Repository | `repository` | Acessar as tabelas pelo JPA. |
| Strategy | `sync/RejeitarVersaoAntiga` | Aplicar a política de conflito de versões. |
| Observer | `audit/AccessAuditListener` | Gravar o evento de acesso publicado pelo filtro HTTP. |
| Adapter | `integration/ExternalServiceClient` | Traduzir chamadas Java para os contratos HTTP de PDF e e-mail. |
| Facade | `sync/SincronizacaoFacade` | Coordenar a sincronização usando os services de cadastro. |
| Builder | `integration/FichaAtendimento` | Montar a ficha com pessoa, prontuário, atendimento e profissional. |

O cliente web aplica Observer de conectividade em conexao.js e separa os repositórios local e remoto. O Observer da Java cuida da auditoria no servidor.

## Como a Java participa da solução completa

A Java fornece o cadastro e a consulta dos atendimentos, autenticação, auditoria, sincronização no servidor e portal administrativo. As rotas de PDF e e-mail chamam os contratos das outras APIs. Sem esses serviços, elas retornam erro de indisponibilidade; não geram um PDF nem enviam uma mensagem por conta própria.

Os serviços externos já estão implementados em `servicos/pdf-api` (Python) e `servicos/email-api` (Node.js), instalados na VM e validados com a Java. Para estudar o restante, consulte `API-SERVICOS.md` e `ARQUITETURA.md`. O roteiro completo e seus resultados estão em `ROTEIRO-APRESENTACAO.md` e `validacao/RESULTADOS.md`.
