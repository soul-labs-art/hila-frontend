$ErrorActionPreference = 'Stop'
$work = Join-Path $env:TEMP 'hila-navidad-qa'
$tls = Join-Path $work 'tls'
New-Item -ItemType Directory -Path $tls -Force | Out-Null
$settings = Join-Path $work 'local.json'
if (!(Test-Path -LiteralPath $settings)) {
    $values = @{ QA_PUBLISHED_AT = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ') }
    foreach ($key in 'QA_DB_KEY','QA_OUTBOX_KEY','QA_STORAGE_KEY','QA_PASSWORD') {
        $values[$key] = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
    }
    $values | ConvertTo-Json | Set-Content -LiteralPath $settings -Encoding utf8
}
$secrets = Get-Content -Raw -LiteralPath $settings | ConvertFrom-Json -AsHashtable
if ($secrets.QA_PUBLISHED_AT -is [DateTime]) {
    $secrets.QA_PUBLISHED_AT = $secrets.QA_PUBLISHED_AT.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
}
foreach ($key in 'QA_DB_KEY','QA_OUTBOX_KEY','QA_STORAGE_KEY','QA_PASSWORD','QA_PUBLISHED_AT') {
    [Environment]::SetEnvironmentVariable($key, $secrets[$key], 'Process')
}
if (!(Test-Path -LiteralPath "$tls/cert.pem")) {
    $openssl = (Get-Command openssl -ErrorAction SilentlyContinue).Source
    if (!$openssl) { $openssl = "$env:ProgramFiles/Git/usr/bin/openssl.exe" }
    & $openssl req -x509 -newkey rsa:2048 -nodes -days 7 -subj '/CN=127.0.0.1' -addext 'subjectAltName=IP:127.0.0.1' -keyout "$tls/key.pem" -out "$tls/cert.pem"
    if ($LASTEXITCODE) { throw 'No se pudo crear el certificado local.' }
}
$env:QA_TLS_DIR = $tls.Replace('\','/')
$env:E2E_BASE_URL = 'https://127.0.0.1:8446'
$env:E2E_MAILPIT_URL = 'http://127.0.0.1:8036'
$env:COMPOSE_FILE = Join-Path $PSScriptRoot 'compose.yaml'
$env:COMPOSE_PROJECT_NAME = 'hila-navidad'
