-- ============================================
-- Orbit — Docker PostgreSQL Bootstrap
-- ============================================
-- Creates extensions that require superuser.
-- Schema is managed by Flyway (Spring Boot).
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "vector";
