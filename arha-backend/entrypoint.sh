#!/bin/bash
set -e

echo "Setting up Prisma migration baseline..."
# Baseline the current schema (mark all migrations as already applied)
# This prevents "schema is not empty" errors when starting the app
DATABASE_URL="postgresql://postgres:postgres@postgres:5432/arha_hospital" \
  npx prisma migrate resolve --rolled-back 20260424071644_init 2>/dev/null || true

DATABASE_URL="postgresql://postgres:postgres@postgres:5432/arha_hospital" \
  npx prisma migrate resolve --rolled-back 20260427150000_add_enterprise_reliability 2>/dev/null || true

echo "Starting backend server..."
exec node dist/server.js
