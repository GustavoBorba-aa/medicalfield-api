# Acesso à VM e teste de reconexão

## Uso diário

Os quatro serviços já estão instalados, ativos e habilitados para iniciar com a VM. Abra o aplicativo ou o portal pelo HTTPS; não é necessário abrir o terminal nem manter um túnel SSH:

- Aplicativo do socorrista: `https://177.44.248.45/cliente/index.html`
- Portal administrativo: `https://177.44.248.45/login`

Desligar o Wi-Fi do seu computador derruba a conexão SSH, mas não desliga a VM. Ao religar a rede, o aplicativo aberto retoma a sincronização diretamente pelo HTTPS.

O backend continua na VM da Univates e o cliente continua com IndexedDB, fila, autenticação e o botão Online/Offline do enunciado. A mudança de implantação fornece um endereço HTTPS direto para o navegador; o socorrista deixa de precisar do túnel SSH no uso diário. Caddy é o proxy HTTPS, não uma API de negócio adicional.

## Atualização da Java e do acesso HTTPS

O pacote usa o JAR já gerado em `target`. Quando houver alterações de código posteriores, gere-o novamente com JDK 21 e `mvnw.cmd package` antes de instalar.

No PowerShell do Windows, na pasta do projeto do IntelliJ:

```powershell
cd "C:\Users\gusta\Desktop\medical-api\medicalfield-api"
.\docs\deploy\atualizar-vm.ps1
```

O instalador solicita a senha SSH da VM e, dentro da VM, a autenticação sudo. A senha não é gravada no script, no pacote nem no código. O script guarda uma cópia do JAR anterior e usa o banco, as chaves e o arquivo de ambiente já existentes.

A porta HTTP 80 existente é preservada. O serviço `medicalfield-https` atende a porta TCP 443. Encaminha `/pdf-api/*` à Python em `127.0.0.1:8001`, `/email-api/*` à Node.js em `127.0.0.1:3001` e os demais caminhos à Java em `127.0.0.1:8080`. O proxy usa Caddy com certificado público de IP e renovação automática pelo Let's Encrypt. As portas internas não precisam ser expostas.

Esse script atualiza o JAR e o proxy; não reinstala os serviços externos. A instalação dos três serviços usa `docs/deploy/instalar-servicos.sh`, a migração aditiva `002-servicos.sql`, os arquivos públicos deste repositório e a configuração SMTP privada. As unidades `medicalfield-pdf.service` e `medicalfield-email.service` mantêm processos separados. As dependências Python ficam em um ambiente virtual e o Node.js do projeto fica em `/opt/medicalfield`, sem substituir o Node de outras aplicações. As senhas de banco e SMTP ficam em `/etc/medicalfield/*.env`, com acesso restrito; apenas a chave pública JWT é compartilhada.

A instalação só informa conclusão depois de validar o HTTPS e conferir que uma rota clínica sem token retorna 401. Se a porta 443 estiver bloqueada pela infraestrutura da Univates, a emissão do certificado não termina: o instalador informa a pendência e o acesso anterior por SSH permanece disponível. É necessário pedir a liberação dessa porta à Univates; não se deve contornar avisos de certificado no navegador.

Após a confirmação de instalação:

- Aplicativo: `https://177.44.248.45/cliente/index.html`
- Portal: `https://177.44.248.45/login`

Antes de mudar de endereço, sincronize as pendências no endereço antigo, usando o mesmo navegador em que foram cadastradas. O navegador mantém bancos separados por endereço: mudar para HTTPS não transfere automaticamente os registros que ainda não foram enviados. Os registros do endereço antigo não são apagados por esta atualização.

## Conferir o comportamento exigido

1. Abra o endereço HTTPS no mesmo navegador/dispositivo que será usado na demonstração. Entre online com o profissional cadastrado e aguarde o recebimento dos cadastros e a mensagem de disponibilidade offline.
2. Mantenha a aplicação aberta. Para o roteiro em sala, use Simular offline com a rede ligada; para uma queda real, deixe o simulador desativado e desligue o Wi-Fi.
3. Cadastre uma pessoa fictícia, um prontuário e um atendimento. As operações ficam pendentes no dispositivo.
4. No teste pelo simulador, confirme no portal que os registros ainda não aparecem.
5. Volte para Online ou religue o Wi-Fi. Sem executar comandos, aguarde a retomada automática e a confirmação de envio.
6. Confira que as pendências chegaram a zero e que os registros aparecem no portal. Repetir Sincronizar agora não deve duplicar o atendimento.

Se o servidor ainda estiver indisponível quando a rede voltar, a fila permanece e o cliente tenta novamente com espera crescente, limitada a um minuto. O indicador distingue essa situação de uma conexão confirmada com a API. Se a credencial expirar, renove o login quando houver conexão; as pendências permanecem.

O primeiro login continua online. Depois dele, também é possível fechar e reabrir o navegador sem rede: informe a mesma credencial e a senha da última entrada online neste dispositivo. O acesso preparado fica cifrado; a senha não é armazenada. Confira a mensagem de disponibilidade offline antes de sair para uma área sem sinal. Se o token tiver vencido, o registro local continua funcionando; o envio exige renovar o login quando houver conexão.

## Administração

Estes comandos são para administrar a VM; não fazem parte do atendimento:

```bash
systemctl status medicalfield medicalfield-pdf medicalfield-email medicalfield-https --no-pager
sudo journalctl -u medicalfield-https -n 40 --no-pager
```

## Validação atual

Em 22/11/2026, o roteiro completo de 17 passos passou na VM: portal, cliente, inserção direta no banco, cadastro offline, sincronização automática, download do PDF e envio aceito pelo SMTP real. Também passaram as 28 requisições e 34 verificações da coleção no Newman, incluindo autenticação dos três serviços. Consulte `validacao/RESULTADOS.md` para os resultados e os limites da comprovação de e-mail. O corte físico do Wi-Fi pode ser repetido pelo usuário seguindo o roteiro acima; o teste automatizado usou o simulador do cliente.
