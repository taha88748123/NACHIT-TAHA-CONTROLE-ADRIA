#!/usr/bin/env bash
# Lancement local des services (bash / Git Bash / WSL)
# Prerequis : mvn clean package deja execute a la racine.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

start() {
  local name=$1 jar=$2
  echo "Demarrage de $name..."
  nohup java -jar "$jar" > "logs-$name.log" 2>&1 &
  sleep 8
}

mkdir -p logs
start discovery-service discovery-service/target/discovery-service-1.0.0.jar
start config-service config-service/target/config-service-1.0.0.jar
start keynote-service keynote-service/target/keynote-service-1.0.0.jar
start conference-service conference-service/target/conference-service-1.0.0.jar
APP_SECURITY_ENABLED=false start gateway-service gateway-service/target/gateway-service-1.0.0.jar

echo "Services lances. Frontend : cd angular-front-app && npm start"
echo "Gateway : http://localhost:8080 (mode local simplifie, sans JWT)"
