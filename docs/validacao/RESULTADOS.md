# Resultados da validação — atualização de 23/11/2026

A implantação em `https://177.44.248.45` foi validada com as três APIs reais e PostgreSQL da VM. Os dados criados pelos testes são fictícios.

## Atualização funcional de 23/11

A versão `20261123.1` foi instalada na VM após os testes. Dez verificações adicionais passaram no servidor real: acesso ao portal paginado, preparação online do acesso cifrado, fechamento e reabertura do navegador sem rede, autenticação local por senha, cadastro de pessoa/prontuário/atendimento offline, preservação após recarga, ausência no servidor antes da conexão, sincronização automática sem duplicação, consulta no portal e obtenção do PDF. O replay do envio já confirmado manteve o mesmo identificador SMTP e não produziu outro e-mail.

A senha não é gravada no dispositivo. O acesso persistente é cifrado; uma nova entrada offline exige a senha da última autenticação online. As rotas remotas continuam exigindo JWT válido. A expiração do token não impede registrar offline, mas exige renovar o acesso online para autorizar o envio. O teste de reabertura está em `retomada-offline-vm.json` e o PDF fictício obtido nessa execução é `ficha-retomada-ficticia.pdf`.

O IntelliJ foi aberto diretamente na pasta `medicalfield-api`, que contém `pom.xml`, `src`, `servicos` e `docs`. A pasta externa `medical-api` não representa outra API. Os ajustes visuais desta atualização se limitam aos textos de identificação e orientação do atendimento pré-hospitalar; a disposição das telas foi preservada.

## Testes automatizados

| Conjunto | Resultado |
|---|---|
| Java / Maven | 28 testes passaram, incluindo paginação e chamada remota fora de transação |
| Cliente / Node test runner | 44 testes passaram, incluindo acesso local cifrado |
| Python / pytest | 13 testes passaram |
| API Node.js / Node test runner | 9 testes passaram |
| Coleção Postman / Newman, execução de 22/11 | 28 requisições, 34 verificações, nenhuma falha |
| Roteiro de apresentação na VM, execução de 22/11 | 17 de 17 passos passaram |

As respostas negativas esperadas, como 401 sem token e 409 por conflito, também foram verificadas. Os testes unitários usam banco/SMTP de teste e não enviam mensagens externas. Na execução histórica do Newman, quatro requisições manuais de e-mail foram ignoradas para não produzir outro envio. O Newman foi removido das dependências após a revisão dos alertas; a coleção permanece disponível para o Postman. A auditoria npm do pacote de ferramentas de teste atualizado não apontou vulnerabilidades.

## Roteiro com interface gráfica

O teste usou Chrome em perfil isolado, o portal administrativo e o cliente do socorrista. Verificou login, listas, atendimento online, inserção de medicamento diretamente no banco, recebimento desse medicamento pelo cliente, cadastro offline, ausência desse cadastro no portal antes do envio, sincronização automática e consulta posterior no portal.

O modo offline foi acionado pelo simulador da própria interface, como no roteiro do enunciado. O teste físico de desligar o Wi-Fi pode ser repetido pelo usuário conforme `../ACESSO-VM.md`. O primeiro login e a preparação do aplicativo continuam precisando de conexão; com a sessão preparada, os registros e pendências permanecem no IndexedDB.

O portal baixou um PDF real gerado pela Python. Foi enviada **uma mensagem real** com o PDF fictício para o destinatário autorizado. O Gmail confirmou a aceitação pelo SMTP e o usuário confirmou o recebimento com o anexo na caixa de destino. Essa confirmação foi fornecida pelo destinatário, não inferida da resposta HTTP.

O reenvio da mesma operação devolveu o resultado anterior, sem outro e-mail. Após reiniciar somente a API Node.js, a consulta do envio ainda retornou ENVIADO: a confirmação permanece no PostgreSQL.

## Implantação e auditoria

Os serviços `medicalfield`, `medicalfield-pdf`, `medicalfield-email` e `medicalfield-https` foram conferidos como ativos e habilitados para iniciar com a VM. O navegador usa HTTPS direto, independentemente do terminal SSH. As três APIs recusaram acesso sem token. Os logs foram conferidos com data/hora, IP, profissional, método, rota, status e duração.

Foi feito backup do banco antes da implantação. A migração dos serviços acrescenta tabelas, preservando os registros existentes. O profissional fictício usado pelo roteiro foi desativado ao encerrar os testes; os registros fictícios e a auditoria foram preservados para estudo.

## Evidências e reprodução

- `roteiro-vm-resultados.json`: resultado dos 17 passos, idempotência e auditoria.
- `postman-resultados.json`: contagem e falhas da execução da coleção.
- `retomada-offline-vm.json`: reabertura offline, sincronização automática, PDF e replay de e-mail na versão final.
- `ficha-roteiro-ficticia.pdf`: documento obtido pelo botão do portal.
- `ficha-portal-ficticia.png`: tela do portal durante a validação.
- `../ROTEIRO-APRESENTACAO.md`: ações para a apresentação.
- `../ARQUITETURA.md`: componentes, desenho e padrões de projeto.

Os scripts de integração estão em `../../testes`. As credenciais e os tokens de execução são privados e não acompanham as evidências. Rodar novamente o roteiro com envio habilitado cria novos dados fictícios e uma nova mensagem; a coleção deixa esse envio desativado por padrão.

## Correspondência com o enunciado

| Critério | Implementação e evidência |
|---|---|
| Três APIs em linguagens distintas | Java/Spring Boot, Python/FastAPI e JavaScript/Node.js, com código e processos separados |
| Persistência central e embarcada | PostgreSQL na VM e IndexedDB no cliente, com fila e logs locais |
| Implantação na Univates | HTTPS direto e quatro serviços systemd habilitados |
| Autenticação e auditoria das APIs | JWT, credencial profissional e logs dos sete campos definidos no enunciado |
| Interfaces administrativa e do socorrista | Consultas do portal, ficha de atendimento e seletor Online/Offline |
| Sincronização e concorrência | Retomada automática, chaves de idempotência, versões e revisão explícita de conflitos |
| Padrões de projeto | Repository, Strategy, Observer, Adapter, Facade e Builder descritos em `../ARQUITETURA.md` |
| PDF e e-mail com anexo | Download real, recebimento confirmado pelo usuário e replay sem nova mensagem |
| Documentação e validação | Desenho, tecnologias, endpoints, tabelas, coleção Postman e roteiro de 17 passos |
