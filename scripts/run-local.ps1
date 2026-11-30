# Lancement local des services (PowerShell)
# Prerequis : mvn clean package deja execute a la racine.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Start-Service-Jar($name, $port, $jar) {
    Write-Host "Demarrage de $name sur le port $port ..." -ForegroundColor Cyan
    Start-Process -FilePath "java" -ArgumentList "-jar", $jar -WorkingDirectory $root -WindowStyle Minimized
    Start-Sleep -Seconds 8
}

Start-Service-Jar "discovery-service" 8761 "discovery-service/target/discovery-service-1.0.0.jar"
Start-Service-Jar "config-service" 8888 "config-service/target/config-service-1.0.0.jar"
Start-Service-Jar "keynote-service" 8081 "keynote-service/target/keynote-service-1.0.0.jar"
Start-Service-Jar "conference-service" 8082 "conference-service/target/conference-service-1.0.0.jar"

$env:APP_SECURITY_ENABLED = "false"
Start-Service-Jar "gateway-service (mode local sans Keycloak)" 8080 "gateway-service/target/gateway-service-1.0.0.jar"

Write-Host ""
Write-Host "Services lances. Frontend :" -ForegroundColor Green
Write-Host "  cd angular-front-app ; npm start"
Write-Host "Gateway API : http://localhost:8080 (securite desactivee en local via APP_SECURITY_ENABLED=false)"
Write-Host "Pour le mode securise, demarrer Docker Desktop puis : docker compose up keycloak"
