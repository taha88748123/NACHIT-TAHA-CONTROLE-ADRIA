-- Base principale creee par POSTGRES_DB (keynotes).
-- Creation de la seconde base utilisee par conference-service.
SELECT 'CREATE DATABASE conferences'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'conferences')\gexec
