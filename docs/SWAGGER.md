# Documentação Swagger do MedicalField

## Abrir

Abra **`docs/swagger/index.html`** no navegador. Basta dar dois cliques no arquivo; não é necessário iniciar as APIs, conectar à VM ou instalar dependências.

No seletor **API**, escolha Java, Python ou Node.js. Clique em um grupo e depois em uma rota para consultar sua descrição, parâmetros, corpo JSON, respostas e modelos de dados.

Essa documentação funciona offline. Os arquivos do Swagger UI estão incluídos na pasta `vendor`, sem depender de CDN.

## Conteúdo

| API | Responsabilidade | Contrato OpenAPI para entrega/importação |
|---|---|---|
| Java / Spring Boot | Cadastros, autenticação, sincronização, auditoria e integração | [openapi/java.json](openapi/java.json) |
| Python / FastAPI | Geração da ficha em PDF | [openapi/pdf.json](openapi/pdf.json) |
| JavaScript / Node.js | Envio de e-mail com o PDF anexado | [openapi/email.json](openapi/email.json) |

São **31 operações Java, 3 Python e 4 Node.js**, correspondentes às rotas implementadas. A documentação descreve os contratos HTTP; o IndexedDB e as páginas HTML do portal não são APIs REST.

## Autenticação e testes

A documentação é de consulta: ela não dispara requisições para a VM. Os testes continuam disponíveis no Postman, usando a coleção do projeto, ou pela interface da aplicação.

Para chamar as APIs, obtenha o JWT em `POST /auth/login`, com sua credencial profissional e senha. Nas demais rotas, envie `Authorization: Bearer TOKEN`. As operações marcadas **[ADMIN]** exigem administrador. Nenhum arquivo da documentação contém senha ou token real.

- **Idempotency-Key:** UUID único por operação nos endpoints que exigem esse cabeçalho. Ao repetir um pedido após uma queda, reutilize a mesma chave e o mesmo conteúdo.
- **Relacionamentos:** crie a pessoa antes do prontuário; use o ID do prontuário ao criar o atendimento.
- **GET /prontuario/{id} e GET /atendimento/{id}:** o ID dessas duas consultas é o da **pessoa**. Para consultar um atendimento específico, use `GET /atendimento/detalhe/{id}`.
- **Atualizações:** envie a `versao` atual. Na sincronização em lote, use `versaoBase`.
- **POST /sync:** confira o resultado de cada operação. HTTP `200` do lote pode conter operações com `ERRO` ou `CONFLITO`.
- **Medicamentos:** `DELETE /medicamento/{id}` faz inativação lógica e preserva o histórico.
- **PDF:** a resposta é um arquivo `application/pdf`.
- **E-mail:** o envio usa SMTP real. Aceitação pelo SMTP não comprova entrega na caixa de entrada.

## Atualizar a documentação

Os contratos são arquivos estáticos. Se uma rota ou campo mudar, atualize o JSON correspondente em `docs/openapi/` e execute, na raiz do projeto:

```powershell
python docs/swagger/gerar.py
```

O script usa somente a biblioteca padrão do Python e atualiza os dados exibidos pelo HTML. Ele não executa nem modifica as APIs.

O visualizador usa [Swagger UI](https://github.com/swagger-api/swagger-ui), versão 5.35.1, com licença Apache 2.0. Seus arquivos e avisos de licença estão em `docs/swagger/vendor/`.
