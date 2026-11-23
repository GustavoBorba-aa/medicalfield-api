# Validação de integração

Para a apresentação, siga `../docs/ROTEIRO-APRESENTACAO.md`. Não é necessário executar estes scripts para usar a aplicação.

`roteiro-vm.mjs` automatiza os 17 passos em um perfil Chrome isolado. Usa um administrador para o portal e um profissional fictício para o cliente. Os arquivos de acesso ficam em `../.local`, fora do Git. A preparação `preparar-vm.py` deve ser executada na VM, onde estão a configuração privada do banco e a senha administrativa em `validacao-admin.env`. O modo `medicamento` faz a inserção direta do passo 9; `encerrar ID` desativa somente o profissional fictício criado pelo roteiro.

Para validar as rotas, importe `../docs/MedicalField.postman_collection.json` no Postman, preencha credencial e senha nas variáveis locais e use o Collection Runner. A coleção guarda o token durante a execução e deixa o envio de e-mail desativado por padrão. `npm ci` nesta pasta instala apenas o Playwright para o roteiro com GUI.

O roteiro com GUI faz um envio real de PDF somente com `MF_ENVIAR_EMAIL=true` e o destinatário autorizado em `MF_DESTINATARIO_TESTE`; sua repetição precisa considerar esse efeito. O runner do Postman deixa o envio desativado. Os testes isolados em `../servicos` usam SMTP de teste.

O Newman foi retirado das dependências após a revisão dos alertas transitivos. O resultado histórico de sua execução foi preservado em `../docs/validacao/postman-resultados.json`; a coleção continua sendo um arquivo Postman padrão. Os resultados da validação estão em `../docs/validacao/RESULTADOS.md`.

`retomada-vm.mjs` acrescenta o teste de fechar e reabrir o navegador sem rede, autenticar localmente, registrar e sincronizar automaticamente. Usa um perfil Chrome isolado e dados fictícios. O teste de e-mail reutiliza uma operação já confirmada, depois de conferir o estado ENVIADO e os bytes exatos do PDF anterior; não produz outra mensagem. O destinatário autorizado é informado por `MF_DESTINATARIO_TESTE`.
