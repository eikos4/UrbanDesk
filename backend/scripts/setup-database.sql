-- Ejecutar en pgAdmin o psql como usuario postgres (sin Docker)
CREATE USER domodesk WITH PASSWORD 'domodesk';
CREATE DATABASE domodesk OWNER domodesk;
GRANT ALL PRIVILEGES ON DATABASE domodesk TO domodesk;
