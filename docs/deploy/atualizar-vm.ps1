param([switch]$PrepararSomente)
$ErrorActionPreference = 'Stop'
$raizProjeto = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$arquivoResultado = Join-Path $raizProjeto 'target\resultado-acesso-direto.json'
function Registrar-Resultado([string]$estado, [string]$mensagem) {
    $null = New-Item -ItemType Directory -Path (Join-Path $raizProjeto 'target') -Force
    [IO.File]::WriteAllText($arquivoResultado, (@{estado=$estado;mensagem=$mensagem} | ConvertTo-Json), [Text.UTF8Encoding]::new($false))
}
try {
Registrar-Resultado 'preparando' 'Preparando o pacote de atualizacao.'
$jarProjeto = Join-Path $raizProjeto 'target\medicalfield-api-0.0.1-SNAPSHOT.jar'
if (!(Test-Path -LiteralPath $jarProjeto)) { throw 'Gere o JAR com JDK 21 antes de instalar.' }
foreach ($programa in @('ssh', 'scp', 'tar')) {
    if (!(Get-Command $programa -ErrorAction SilentlyContinue)) { throw ('Comando ausente: ' + $programa) }
}
Write-Host 'Instalacao unica do MedicalField na VM. As senhas serao solicitadas apenas pelo SSH/sudo.'
Write-Host 'Antes de trocar de endereco, sincronize as pendencias do aplicativo no endereco antigo.'
$pastaPacote = Join-Path $raizProjeto ('target\pacote-vm-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
$null = New-Item -ItemType Directory -Path $pastaPacote
Copy-Item -LiteralPath $jarProjeto -Destination (Join-Path $pastaPacote 'medicalfield-api-novo.jar')
$fluxoJar = [IO.File]::OpenRead($jarProjeto)
$shaJar = [Security.Cryptography.SHA256]::Create()
try { $hashJar = [BitConverter]::ToString($shaJar.ComputeHash($fluxoJar)).Replace('-','').ToLowerInvariant() }
finally { $fluxoJar.Dispose(); $shaJar.Dispose() }
$utf8 = [Text.UTF8Encoding]::new($false)
[IO.File]::WriteAllText((Join-Path $pastaPacote 'medicalfield-api-novo.jar.sha256'), "$hashJar  medicalfield-api-novo.jar`n", $utf8)
foreach ($nome in @('instalar-acesso-direto.sh', 'medicalfield-https.service', 'Caddyfile')) {
    $texto = [IO.File]::ReadAllText((Join-Path $PSScriptRoot $nome)).Replace("`r`n", "`n")
    [IO.File]::WriteAllText((Join-Path $pastaPacote $nome), $texto, $utf8)
}
$arquivoPacote = Join-Path $raizProjeto 'target\medicalfield-atualizacao.tar.gz'
& tar -czf $arquivoPacote -C $pastaPacote .
if ($LASTEXITCODE -ne 0) { throw 'Nao foi possivel preparar o pacote.' }
if ($PrepararSomente) {
    Registrar-Resultado 'pacote-pronto' 'Pacote local preparado; nenhum acesso SSH foi realizado.'
    Write-Host ('Pacote preparado: ' + $arquivoPacote)
    return
}
& scp $arquivoPacote 'univates@177.44.248.45:medicalfield/medicalfield-atualizacao.tar.gz'
if ($LASTEXITCODE -ne 0) { throw 'O envio falhou. Nenhum servico foi reiniciado pelo instalador.' }
$comandoRemoto = 'set -eu; cd ~/medicalfield; mkdir -p atualizacao-direta; tar -xzf medicalfield-atualizacao.tar.gz -C atualizacao-direta; sudo bash atualizacao-direta/instalar-acesso-direto.sh'
Registrar-Resultado 'instalando' 'Pacote enviado. Autentique o acesso SSH/sudo na janela do instalador.'
& ssh -t -o ServerAliveInterval=30 'univates@177.44.248.45' $comandoRemoto
if ($LASTEXITCODE -ne 0) { throw 'A instalacao nao terminou. Envie a mensagem exibida pelo instalador para conferir o motivo.' }
Write-Host 'Concluido. Aplicativo: https://177.44.248.45/cliente/index.html'
Write-Host 'Portal: https://177.44.248.45/login'
Registrar-Resultado 'concluido' 'Instalacao HTTPS concluida e rota clinica sem token conferida.'
} catch {
    Registrar-Resultado 'erro' $_.Exception.Message
    throw
}
