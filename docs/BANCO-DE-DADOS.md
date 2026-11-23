# Banco central e banco local

O PostgreSQL central usa o banco `medicalfield` e o esquema `public`. O JPA faz o mapeamento entre as entidades Java e as tabelas. Os testes automatizados usam H2 separado do banco de estudo.

## Tabelas

| Tabela | Conteúdo e campos principais |
|---|---|
| `pessoa` | `id` UUID, `nome`, `documento`, `data_nascimento`, `versao`, `criado_em`, `atualizado_em`. |
| `prontuario` | `id` UUID, `pessoa_id` único, `alergias`, `historico`, `versao`, datas de criação e atualização. |
| `atendimento` | `id` UUID, `prontuario_id`, `profissional_id`, `ocorrido_em`, `glasgow`, `protocolo_triagem`, `classificacao`, `observacoes`, `versao`, datas e colunas dos sinais vitais. |
| `atendimento_medicamento` | `atendimento_id`, `medicamento_id`, `dose` decimal com seis casas, `unidade`, `via`, `administrado_em`. |
| `medicamento` | `id` UUID, `nome`, `apresentacao`, `unidade`, `ativo`. |
| `profissional` | `id` UUID, `nome`, `tipo_credencial`, `credencial` única, `senha_hash`, `ativo`, `administrador`. A senha é armazenada como hash BCrypt e não é devolvida na API. |
| `regra_seguranca` | `id` UUID, `codigo` único, `descricao`, `versao`, `ativo`. São textos de apoio cadastrados para consulta. |
| `operacao_processada` | `id`, `profissional_id`, `chave`, `hash_requisicao`, `resposta`. A combinação profissional/chave é única e impede duplicação de operações. |
| `log_acesso` | `id`, `data_hora`, `ip_cliente`, `profissional_id`, `metodo`, `rota`, `status_code`, `duracao_ms`. O profissional pode estar ausente em tentativas sem autenticação. |
| `log_offline` | `id`, `evento_id`, `profissional_id`, `ocorrido_em`, `recebido_em`, `acao`, `entidade_id`, `detalhe`. A combinação profissional/evento é única. |
| `auditoria_clinica` | `id`, `ocorrido_em`, `profissional_id`, `tipo`, `entidade_id`, `anterior`, `posterior`. Guarda as alterações clínicas com o profissional responsável. |
| `servico_log_acesso` | `id` bigint, `servico`, `data_hora`, `ip_cliente`, `profissional_id`, `metodo`, `rota`, `status_code`, `duracao_ms`. Consolida os acessos das APIs Python e Node.js. |
| `email_envio` | Chave primária composta por `profissional_id` e `chave` UUID; `hash_requisicao`, `destinatario`, `assunto`, `estado`, `message_id`, `erro_codigo`, `criado_em` e `atualizado_em`. Persiste a reserva e o resultado do envio por SMTP. |

## Relacionamentos

- Uma pessoa possui no máximo um prontuário.
- Um prontuário possui vários atendimentos.
- Um profissional é vinculado a vários atendimentos.
- Um atendimento contém várias administrações de medicamentos.
- Cada administração referencia um medicamento do cadastro de apoio.

Os IDs são UUIDs para permitir sua geração no cliente mesmo sem conexão. `versao` nas entidades clínicas usa `@Version` para detectar alterações concorrentes. Os horários da API usam UTC no formato ISO 8601.

## Consultar no pgAdmin

Abra o Query Tool do banco `medicalfield`. Estas consultas apenas leem os dados:

```sql
SELECT id, nome, versao FROM pessoa ORDER BY criado_em DESC;

SELECT a.id, p.nome AS pessoa, a.ocorrido_em,
       a.protocolo_triagem, a.classificacao,
       f.credencial AS profissional
FROM atendimento a
JOIN prontuario pr ON pr.id = a.prontuario_id
JOIN pessoa p ON p.id = pr.pessoa_id
JOIN profissional f ON f.id = a.profissional_id
ORDER BY a.ocorrido_em DESC;

SELECT data_hora, ip_cliente, profissional_id,
       metodo, rota, status_code, duracao_ms
FROM log_acesso ORDER BY data_hora DESC LIMIT 20;
```

O README contém um exemplo de inserção manual de medicamento, usado no roteiro do professor. A inserção passa a aparecer nas próximas consultas da API e na próxima leitura de `/sync`.

## Criação das tabelas

No perfil `local`, `spring.jpa.hibernate.ddl-auto=update` cria e atualiza o esquema sem excluir os registros. Sem esse perfil, a configuração padrão é `validate`: o banco e as tabelas precisam existir antes da inicialização. O banco da VM já está provisionado. As tabelas de auditoria dos serviços e de controle de e-mail foram acrescentadas por `deploy/002-servicos.sql`, sem remover tabelas ou registros existentes. O instalador faz um backup do PostgreSQL antes da atualização.

`email_envio` mantém a chave e o resultado do envio mesmo quando o processo Node.js reinicia. ENVIADO significa aceitação pelo SMTP; FALHA permite revisão; INCERTO impede uma repetição automática quando não é possível afirmar se o provedor já recebeu a mensagem.

## Banco embarcado do cliente

O cliente web usa IndexedDB, separado por profissional (`medicalfield-cliente-<profissionalId>`). O object store `estado` mantém as coleções `pessoas`, `prontuarios`, `atendimentos`, `medicamentos`, `regras`, `fila`, `logs` e o horário da última sincronização. A ficha, a fila e os logs são gravados juntos em uma transação local. A fila contém a ação, UUID da operação, tipo, ID, versão base, dados e dependências. Os logs locais têm UUID próprio para reenvio sem duplicação.

Dados pendentes são preservados quando o snapshot central é atualizado. As versões devolvidas pelo servidor orientam a revisão dos conflitos na interface. Consulte `CLIENTE-SOCORRISTA.md` para o roteiro de demonstração e o ciclo de sessão.

O banco IndexedDB `medicalfield-acessos`, no object store `perfis`, contém a credencial normalizada, versão do formato, salt aleatório, IV e conteúdo cifrado do acesso preparado online. A chave AES-GCM de 256 bits é derivada da senha por PBKDF2/SHA-256 com 600.000 iterações e não é persistida. A senha e o token não são armazenados em texto nesse banco. A sessão aberta usa sessionStorage; ao fechar o navegador, a próxima entrada offline exige novamente a senha. O servidor continua exigindo um token válido para receber os dados.
