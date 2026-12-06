# Roteiro de apresentação - MedicalField

Este roteiro corresponde aos 17 passos do enunciado. Use somente dados fictícios. Abra o portal e o cliente em abas separadas. Para demonstrar o portal enquanto o cliente está offline no mesmo computador, use o botão **Simular offline** do cliente; ele não corta a conexão da aba administrativa.

Portal: `https://177.44.248.45/login`.
Cliente: `https://177.44.248.45/cliente/index.html`.

As credenciais são as contas profissionais configuradas no ambiente; não fazem parte do Git. Para o portal é necessário um administrador. O primeiro acesso do cliente precisa de conexão para autenticar e preparar os arquivos e dados locais.

| Passo do PDF | Ação | Resultado esperado |
|---|---|---|
| 1 | Portal: entrar com credencial administrativa | Painel administrativo aberto |
| 2 | Portal: abrir as listas de cadastros | Pessoas, medicamentos, profissionais e regras visíveis |
| 3 | Portal: abrir Prontuários | Prontuários recebidos do PostgreSQL |
| 4 | Portal: abrir Atendimentos | Lista de atendimentos do servidor |
| 5 | Cliente: entrar com credencial profissional | Identificação do profissional e formulário |
| 6 | Cliente: Sincronizar agora | Dados do servidor recebidos no banco local |
| 7 | Cliente Online: cadastrar pessoa/prontuário e atendimento fictício | Ficha salva e sincronizada, sem duplicação |
| 8 | Portal: atualizar a lista e abrir a ficha | Atendimento online visível |
| 9 | Inserir um medicamento fictício diretamente no banco | Novo cadastro persistido no PostgreSQL |
| 10 | Portal: atualizar o painel | Listas atualizadas; medicamento aparece em Medicamentos |
| 11 | Cliente: Atualizar cadastros | Novo medicamento passa a estar disponível no cliente |
| 12 | Ativar Simular offline; criar outra pessoa, prontuário e atendimento | Ficha salva no IndexedDB; operações pendentes de envio |
| 13 | Portal: atualizar pessoas/prontuários/atendimentos | O novo cadastro offline ainda não aparece |
| 14 | Cliente: desativar Simular offline | Envio automático das operações, na ordem pessoa, prontuário e atendimento |
| 15 | Portal: atualizar e abrir o novo atendimento | Cadastro offline agora aparece; pendências do cliente chegam a zero |
| 16 | Na ficha do portal: Baixar ficha em PDF | Download de documento válido, com os dados registrados |
| 17 | Na mesma ficha: informar destinatário autorizado e Solicitar envio com PDF | SMTP aceita o envio; conferir a mensagem com PDF na caixa do destinatário |

## Passo 9: exemplo no banco da VM

Entre na VM com `ssh univates@177.44.248.45`. Abra `sudo -u postgres psql -d medicalfield` e execute:

```sql
INSERT INTO medicamento (id,nome,apresentacao,unidade,ativo)
VALUES (gen_random_uuid(),'Medicamento fictício do roteiro','Demonstração acadêmica','unidade',true);
```

Saia do psql com `\q`. O cadastro não representa recomendação clínica.

## Teste adicional com corte real de rede

Com o cliente autenticado, espere **Interface disponível offline neste navegador**. Desligue o Wi-Fi, registre uma ficha e recarregue a página para verificar a persistência. Ligue o Wi-Fi novamente e aguarde a sincronização. A conexão SSH pode cair durante esse teste; os serviços continuam na VM. A URL HTTPS acessa o servidor diretamente e não depende de um túnel SSH.

Para conferir a reabertura, prepare o acesso online uma vez, desligue o Wi-Fi e feche o navegador. Abra novamente o mesmo aplicativo no mesmo dispositivo e origem HTTPS. Informe a credencial e a senha da última entrada online, registre outra ficha e religue o Wi-Fi. A fila será retomada automaticamente. Se o token tiver vencido, renove o acesso online para autorizar o envio; o registro offline continua disponível.

Se o token expirar, use **Renovar acesso** quando houver conexão. Os registros locais e as pendências são mantidos. Se uma operação for recusada, use **Ver motivo** e **Corrigir ficha**; os campos inválidos ficam destacados. Conflitos de versões exigem revisão explícita das duas versões.

## Comprovações complementares

- No aplicativo, entre como administrador e abra **Auditoria**, ao lado de Sincronização. Mostre os sete campos em **Acessos às APIs** e alterne o filtro de API para Java, Python e Node.js. Use **Atualizar logs** depois de uma nova ação. Os tipos **Eventos offline sincronizados** e **Alterações de dados** mostram os eventos recebidos e os valores anteriores/posteriores.

- Postman: importar `docs/MedicalField.postman_collection.json`; login salva o token para os três serviços.
- Confirmar 401 sem token nas três APIs e 403 ao consultar auditoria externa sem administrador.
- Repetir criação com a mesma chave e verificar um único registro.
- Repetir o e-mail com a mesma chave e verificar que a mensagem não foi enviada novamente.
- Consultar os logs da Java e os endpoints administrativos de auditoria de PDF/e-mail.
- Conferir os sete campos de auditoria definidos no documento.

## Quando ligar o computador novamente

Os serviços systemd ficam habilitados para iniciar com a VM. Abra os links HTTPS. Se algum serviço tiver sido parado manualmente, use:

```text
ssh -t univates@177.44.248.45 "sudo systemctl start medicalfield medicalfield-pdf medicalfield-email medicalfield-https"
```

Para consultar o estado dentro da VM:

```text
systemctl status medicalfield medicalfield-pdf medicalfield-email medicalfield-https --no-pager
```

A comprovação de recebimento do e-mail exige verificar a caixa de entrada ou spam do destinatário. Uma resposta SMTP aceita confirma o envio ao provedor, sem garantir leitura ou entrega final.
