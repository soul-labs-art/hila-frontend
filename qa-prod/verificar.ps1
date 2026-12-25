# Comprobación de solo lectura sobre el ensayo. La restauración opcional usa otra base.
param([switch]$Restaurar)
. "$PSScriptRoot/entorno.ps1"
$ErrorActionPreference = 'Stop'
if ((docker compose ps -q db) -ne (docker inspect --format '{{.Id}}' hila-navidad-db-1)) {
    throw 'Se requiere la base aislada del ensayo.'
}
$sql = @'
SELECT json_build_object(
  'verificadas',(SELECT count(*) FROM users WHERE status='ACTIVE' AND email_verified_at IS NOT NULL AND email LIKE '%@example.test'),
  'consentimientos',(SELECT count(*) FROM consents c JOIN policy_publications p ON p.version=c.document_version WHERE c.consent_type='DATA_PROCESSING' AND c.revoked_at IS NULL AND p.version='qa-navidad-01'),
  'avisos_activos',(SELECT count(*) FROM volunteer_profiles WHERE email_opportunity_alerts),
  'avisos_retirados',(SELECT count(*) FROM consents WHERE consent_type='OPPORTUNITY_ALERTS' AND revoked_at IS NOT NULL),
  'organizaciones',(SELECT count(*) FROM organizations WHERE verification_status='APPROVED' AND visibility='PUBLIC'),
  'integrantes',(SELECT count(*) FROM organization_memberships WHERE status='ACTIVE'),
  'causas',(SELECT count(*) FROM causes WHERE status='ACTIVE'),
  'cupos',(SELECT sum(slots_required) FROM needs WHERE status='PUBLISHED'),
  'postulaciones',(SELECT count(*) FROM applications WHERE status='ACCEPTED'),
  'confirmaciones',(SELECT count(*) FROM applications WHERE commitment_status='CONFIRMED'),
  'consultas_cerradas',(SELECT count(*) FROM support_requests WHERE status='CLOSED' AND kind='DATA_QUERY' AND answer IS NOT NULL),
  'envios_fuera_de_prueba',(SELECT count(*) FROM email_outbox WHERE recipient_email NOT LIKE '%@example.test'),
  'correos_fallidos',(SELECT count(*) FROM email_outbox WHERE status='FAILED')
);
'@
function Get-HilaTrialResult([string]$Database) {
    $row = docker compose exec -T db psql -U hila -d $Database -Atq -v ON_ERROR_STOP=1 -c $sql
    if ($LASTEXITCODE) { throw 'No fue posible consultar el ensayo.' }
    return $row
}
$summary = Get-HilaTrialResult 'hila'
$expected = @(5,5,0,1,1,2,1,2,3,2,1,0,0)
$values = ($summary | ConvertFrom-Json -AsHashtable).Values
Write-Output $summary
if (($values -join ',') -ne ($expected -join ',')) { throw 'Hay resultados distintos a los del escenario inicial.' }
if ($Restaurar) {
    $name = 'copia_' + [guid]::NewGuid().ToString('N')
    $timer = [Diagnostics.Stopwatch]::StartNew()
    # La copia y la base se crean exclusivamente dentro del contenedor de ensayo.
    docker compose exec -T db pg_dump -U hila -Fc -f "/tmp/$name.dump" hila
    if ($LASTEXITCODE) { throw 'Falló la copia.' }
    docker compose exec -T db createdb -U hila $name
    if ($LASTEXITCODE) { throw 'Falló la creación de la base de comprobación.' }
    docker compose exec -T db pg_restore -U hila --exit-on-error -d $name "/tmp/$name.dump"
    if ($LASTEXITCODE) { throw 'Falló la restauración.' }
    if ((Get-HilaTrialResult $name) -ne $summary) { throw 'Las métricas difieren después de restaurar.' }
    Write-Output "Copia, restauración y comparación de 13 métricas en $($timer.ElapsedMilliseconds) ms."
}
