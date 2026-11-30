#!/usr/bin/env bash
# Parcours de demonstration complet (services locaux, sans JWT)
set -e
KEYNOTE_URL="${KEYNOTE_URL:-http://localhost:8081}"
CONFERENCE_URL="${CONFERENCE_URL:-http://localhost:8082}"

echo "1) Liste initiale des keynotes"
curl -s "$KEYNOTE_URL/api/keynotes" | head -c 400; echo

echo "2) Creation d'un keynote"
KEYNOTE=$(curl -s -X POST "$KEYNOTE_URL/api/keynotes" \
  -H "Content-Type: application/json" \
  -d '{"nom":"ALAMI","prenom":"Sara","email":"sara.alami@example.com","fonction":"Ingenieure cloud"}')
echo "$KEYNOTE"
KEYNOTE_ID=$(echo "$KEYNOTE" | sed -n 's/.*"id":\([0-9]*\).*/\1/p')

echo "3) Creation d'une conference associee (keynoteId=$KEYNOTE_ID)"
CONF=$(curl -s -X POST "$CONFERENCE_URL/api/conferences" \
  -H "Content-Type: application/json" \
  -d "{\"titre\":\"Kubernetes en pratique\",\"type\":\"ACADEMIQUE\",\"date\":\"2026-12-20\",\"duree\":90,\"nombreInscrits\":120,\"keynoteId\":$KEYNOTE_ID}")
echo "$CONF"
CONF_ID=$(echo "$CONF" | sed -n 's/.*"id":\([0-9]*\).*/\1/p')

echo "4) Ajout d'une review note 5"
curl -s -X POST "$CONFERENCE_URL/api/conferences/$CONF_ID/reviews" \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-12-21","texte":"Excellente conference","note":5}'; echo

echo "5) Ajout d'une review note 3 (score attendu 4.00)"
curl -s -X POST "$CONFERENCE_URL/api/conferences/$CONF_ID/reviews" \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-12-22","texte":"Bien mais perfectible","note":3}'; echo

echo "6) Verification du score"
curl -s "$CONFERENCE_URL/api/conferences/$CONF_ID" | head -c 600; echo

echo "7) Note invalide (6) : doit renvoyer 400"
curl -s -o /dev/null -w "HTTP %{http_code}\n" -X POST "$CONFERENCE_URL/api/conferences/$CONF_ID/reviews" \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-12-22","texte":"Note invalide","note":6}'
