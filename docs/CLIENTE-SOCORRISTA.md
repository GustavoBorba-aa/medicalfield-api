# Aplicativo do socorrista

O cliente web fica no mesmo projeto da API Java, em `src/main/resources/static/cliente`. Não é uma quarta API: é a interface gráfica que consome as rotas Java já existentes. HTML, CSS e JavaScript montam as telas; IndexedDB é o banco embarcado no navegador. PostgreSQL continua sendo o banco central da VM.

## Abrir

Execute a Java e abra `/cliente/index.html` no mesmo endereço da aplicação. No computador, normalmente `http://localhost:8080/cliente/index.html`. O endereço antigo de teste da VM é `http://127.0.0.1:8081/cliente/index.html`, acessado por túnel SSH. Para o uso sem terminal, ative o acesso direto conforme [ACESSO-VM.md](ACESSO-VM.md). Depois da instalação e validação, o endereço passa a ser `https://177.44.248.45/cliente/index.html`.

Entre com uma credencial profissional cadastrada. O primeiro acesso é online e prepara este dispositivo. A senha é enviada à rota de login e não é guardada pelo cliente. Um registro de acesso cifrado permite reabrir o aplicativo com a mesma senha mesmo depois de fechar o navegador sem rede. O banco local fica separado por profissional. Renovar um token não apaga a fila nem os cadastros locais.

Abra o aplicativo como uma página servida pela Java, não como um arquivo HTML. Para disponibilizar a interface offline, o navegador exige HTTPS ou um endereço local como `localhost` e `127.0.0.1`. O acesso pelo túnel SSH atende ao segundo caso. Use o mesmo navegador e endereço durante a demonstração: cada origem tem seu próprio banco local.

## Telas

- **Novo atendimento:** selecionar ou cadastrar pessoa, preencher prontuário, sinais vitais, Glasgow, protocolo/classificação, observações e medicamentos administrados.
- **Atendimentos:** consultar fichas locais, ver o estado de envio e abrir uma ficha para revisão.
- **Medicamentos e regras:** consultar os cadastros recebidos do servidor, inclusive offline. Na ficha, use **Adicionar à ficha**, use o campo único **Medicamento**: clique para abrir a lista ou digite parte do nome e selecione um resultado. A busca também funciona offline e ignora diferenças de maiúsculas e acentos. Informe dose, via e data/hora; a unidade vem do cadastro. O catálogo é atualizado ao abrir a sessão online ou pelo botão **Atualizar cadastros**. O campo Via oferece opções e **Outra via**; os valores antigos são preservados. Sem medicamentos ativos, a interface explica como preparar o cadastro.
- **Cadastrar novo medicamento:** disponível para administradores na própria ficha e em Medicamentos e regras. Informe nome, apresentação e unidade. O aplicativo exige conexão, envia o cadastro à API e, após confirmação, mantém o item no PostgreSQL e no catálogo IndexedDB. Se aberto pela ficha, o novo medicamento já fica selecionado em uma linha, preservando o restante do formulário. Preencha os dados da administração antes de salvar o atendimento. O cadastro usa a mesma UUID nas tentativas para recuperar respostas perdidas sem duplicar o item.
- **Editar e inativar medicamentos:** em Medicamentos e regras, administradores podem corrigir nome, apresentação e unidade usando Editar. Inativar pede confirmação e retira o item das novas seleções após a atualização do catálogo; mantém seu identificador e os atendimentos já registrados. Para reativar, use Editar e marque Ativo no catálogo. Todas essas alterações exigem conexão. Uma administração histórica com medicamento inativo pode ser mantida ao corrigir outros dados da ficha, mas não duplicada nem usada como nova administração. As alterações do catálogo ficam na auditoria com o profissional responsável.
- **Sincronização:** visualizar a fila, erros e conflitos; comparar os dados locais com a versão do servidor e escolher como continuar.
- **Auditoria:** aba exclusiva do administrador, ao lado de Sincronização. Acessos às APIs reúne os sete campos de log da Java, Python e Node.js; filtre por API, status ou texto. Eventos offline sincronizados mostra o momento da ocorrência e do recebimento dos eventos. Alterações de dados permite abrir os valores anterior/posterior. Use Atualizar logs para uma nova consulta. São exibidos até 200 registros da Java por tipo e até 100 acessos de cada API externa, com páginas locais de 50 linhas. A consulta exige conexão, informa falhas parciais e mantém os resultados somente em memória; sair da conta descarta os dados administrativos.

## Roteiro de teste do cliente

1. Entre online e aguarde a atualização dos cadastros.
2. Cadastre uma pessoa, seu prontuário e um atendimento fictício. Confirme o estado Sincronizado e consulte o atendimento no portal administrativo.
3. Insira um medicamento no banco central, como previsto no roteiro do trabalho. Clique em Atualizar cadastros e confira o novo medicamento no cliente.
4. Ative Simular offline. Cadastre outra pessoa com nome fácil de identificar, o prontuário e o atendimento. O resumo deve mostrar três operações pendentes.
5. Atualize a página do cliente. Após a preparação da interface offline, os dados e a fila permanecem no IndexedDB. O modo offline também permanece na mesma aba.
6. Consulte o portal administrativo: a pessoa nova e seu atendimento ainda não devem aparecer no servidor.
7. Desative Simular offline. O Observer de conectividade dispara o envio automático em ordem: pessoa, prontuário, atendimento. Após as confirmações, a fila fica vazia e o atendimento aparece no portal.
8. Clique em Sincronizar agora novamente. Esse envio não deve criar outro atendimento.
9. Para demonstrar conflito: abra uma ficha no cliente e ative Offline; altere o mesmo registro pelo Postman com a versão atual; edite e salve a ficha no cliente; volte a Online. Em Sincronização, compare as versões e escolha reenviar seus dados revisados ou usar os dados do servidor.

## Como os dados são preservados

O registro, a operação pendente e seu evento de log são gravados na mesma transação local. Cada operação possui UUID próprio, mantido quando há timeout ou interrupção. O servidor usa esse UUID para impedir duplicações. Uma operação dependente aguarda a confirmação da anterior.

O cliente distingue falta de rede, simulador offline e servidor indisponível. Se a rede voltar antes da API, a sincronização tenta novamente automaticamente: após 5, 10, 20, 40 e até 60 segundos entre falhas. Não é necessário outro evento online nem apertar o botão para destravar a fila. Com o app aberto, voltar para ele também antecipa uma tentativa. Sem pendências, há uma verificação leve de acesso por minuto; a leitura completa dos cadastros ocorre a cada cinco minutos ou quando solicitada.

Se o token vencer ou o servidor recusar o acesso, as tentativas automáticas param e o app solicita renovar o login. O banco local e as operações continuam guardados; o botão Continuar atendimento local permite voltar ao formulário. Todas as requisições clínicas continuam autenticadas.

A leitura do servidor não sobrescreve os registros que têm alterações locais pendentes. As versões do formulário são mantidas para que uma mudança concorrente seja detectada. Um reenvio após revisão de conflito usa outra chave e a versão recebida do servidor. Logs só saem da fila depois da confirmação do backend.

O Service Worker guarda somente os arquivos da interface. Respostas de login e APIs clínicas não são colocadas nesse cache. Os registros clínicos ficam no banco local separado por profissional.

Depois de uma entrada online, o acesso deste profissional é preparado no IndexedDB. O token e o perfil ficam cifrados com AES-GCM; a chave é derivada da senha por PBKDF2 com salt aleatório e 600 mil iterações. A senha e a chave de decifragem não são armazenadas. Ao fechar e reabrir o navegador sem rede, entre com a credencial e a senha da última entrada online para abrir o perfil local e continuar registrando. O primeiro acesso em outro dispositivo continua precisando de internet.

A autenticação local libera o banco embarcado, sem criar uma autorização nova no servidor. Todas as chamadas remotas continuam exigindo o JWT válido. Se ele vencer durante o atendimento sem sinal, os registros continuam disponíveis; quando a rede voltar, renove o acesso para retomar o envio. Uma recusa 401/403 online não é contornada pelo perfil local. Uma nova entrada online atualiza o acesso cifrado, inclusive após troca de senha.

## Organização do código e padrões

| Arquivo | Responsabilidade |
|---|---|
| `app.js` | Formulários e apresentação dos estados. |
| `banco.js` | Repository local com transações IndexedDB. |
| `repositorio.js` | Operações locais de cadastro e log. |
| `api.js` | Repository remoto / Adapter das rotas HTTP Java. |
| `modelo.js` | Dados, dependências, versões e decisões de conflito. |
| `conexao.js` | Observer de conectividade real e simulada. |
| `sincronizacao.js` | Facade da fila, atualização de cadastros e envio de logs. |
| `reconexao.js` | Agenda novas tentativas sem depender de outro evento de rede. |
| `acesso.js` | Prepara o acesso cifrado e verifica a senha ao reabrir sem rede. |
| `sw.js` | Arquivos da interface disponíveis offline. |

A política Strategy de rejeitar versão antiga continua no servidor Java. A escolha de revisão é mostrada no cliente. Os outros padrões existentes na Java são preservados.

## Testes automatizados

Os testes Java continuam sendo executados por `mvnw.cmd test` (Windows) ou `./mvnw test` (Linux/macOS), com JDK 21. Há um caso para conferir que a interface carrega e as APIs clínicas continuam protegidas.

Os testes da fila e do adapter HTTP usam o executor nativo do Node.js, sem dependências adicionais:

```text
node --test src/test/js/cliente.test.mjs
```

O Node.js executa esses testes da interface. A Java serve o aplicativo no uso normal; separadamente, a API Node.js em `servicos/email-api` é responsável pelo envio de e-mail.

## Atualizar a VM

Na validação local de 20/11/2026, passaram 23 testes Java e 16 testes JavaScript. Pela interface, foram verificados login, atendimento online com dose fracionada, cadastro offline, preservação após recarga, envio automático, recebimento de novo medicamento e revisão de conflito. A conferência HTTP confirmou a ausência do cadastro offline antes do envio e duas fichas únicas depois. O portal administrativo exibiu os dois atendimentos. Essa validação usou Java real com H2 temporário separado; os dados existentes da VM não foram alterados por esses testes.

Na pasta do projeto Windows, com JDK 21, gere o JAR e envie-o com outro nome:

```powershell
.\mvnw.cmd package
scp target/medicalfield-api-0.0.1-SNAPSHOT.jar univates@177.44.248.45:medicalfield/medicalfield-api-novo.jar
```

Dentro da VM, preserve o JAR anterior e reinicie o serviço:

```bash
cd ~/medicalfield
cp -p medicalfield-api.jar medicalfield-api-anterior.jar
mv medicalfield-api-novo.jar medicalfield-api.jar
sudo systemctl restart medicalfield
systemctl status medicalfield --no-pager
```

O arquivo de ambiente, banco central e chaves existentes continuam sendo usados. O novo cliente só aparece na VM depois de instalar o JAR atualizado.

## Integração com as três APIs

As APIs reais de PDF e e-mail estão em `servicos/pdf-api` e `servicos/email-api`, executando na VM com autenticação e logs próprios. O portal oferece download da ficha e envio do PDF anexado. Consulte `API-SERVICOS.md`, `ARQUITETURA.md` e `ROTEIRO-APRESENTACAO.md` para os contratos, o desenho e os 17 passos do enunciado.

As revisões destacam o campo inválido, mostram o medicamento e o valor salvo e oferecem um atalho até o campo. O valor da dose é preservado como decimal, sem arredondamento automático. Uma atualização do aplicativo aguarda o salvamento da ficha em preenchimento e preserva o banco local.

Os dez cadastros de `docs/exemplos/medicamentos-demonstracao.json` são dados fictícios para estudo; não contêm prescrições ou doses sugeridas. O cadastro administrativo está disponível no aplicativo por **Cadastrar novo medicamento**, usando a API autenticada `POST /medicamento`. A inserção diretamente pelo banco continua disponível para o passo específico do roteiro do professor.
