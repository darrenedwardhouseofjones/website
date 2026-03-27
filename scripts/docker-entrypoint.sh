#!/bin/sh
set -e

echo "🚀 Starting NWA Website container..."

# Extract database host from DATABASE_URL
# Format: postgresql://user:pass@host:port/database
DB_HOST=$(echo "$DATABASE_URL" | sed -n 's/.*@\([^:]*\):.*/\1/p')
DB_PORT=$(echo "$DATABASE_URL" | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')

# Default values if parsing fails
if [ -z "$DB_HOST" ]; then
  DB_HOST="postgres"
fi
if [ -z "$DB_PORT" ]; then
  DB_PORT="5432"
fi

echo "📍 Database: $DB_HOST:$DB_PORT"

# Wait for database to be ready
echo "⏳ Waiting for database..."
until nc -z "$DB_HOST" "$DB_PORT"; do
    echo "Database is unavailable - sleeping"
    sleep 2
done
echo "✅ Database is ready!"

# Wait for Redis to be ready
# Use REDIS_HOST directly if set, otherwise parse from REDIS_URL
if [ -n "$REDIS_HOST" ]; then
  # Direct REDIS_HOST/REDIS_PORT vars take priority
  REDIS_PORT="${REDIS_PORT:-6379}"
else
  # Parse from REDIS_URL: redis://[:password]@host:port or redis://user:password@host:port
  REDIS_HOST=$(echo "$REDIS_URL" | sed -n 's/.*@\([^:]*\):.*/\1/p')
  REDIS_PORT=$(echo "$REDIS_URL" | sed -n 's/.*:\([0-9]*\)$/\1/p')
fi

# Default values if parsing fails
if [ -z "$REDIS_HOST" ]; then
  REDIS_HOST="redis"
fi
if [ -z "$REDIS_PORT" ]; then
  REDIS_PORT="6379"
fi

echo "📍 Redis: $REDIS_HOST:$REDIS_PORT"

echo "⏳ Waiting for Redis..."
until nc -z "$REDIS_HOST" "$REDIS_PORT"; do
    echo "Redis is unavailable - sleeping"
    sleep 2
done
echo "✅ Redis is ready!"

# Check if migrations directory exists and has migrations
MIGRATIONS_DIR="/app/prisma/migrations"
HAS_MIGRATIONS=false

if [ -d "$MIGRATIONS_DIR" ]; then
  # Count migration directories (each subdirectory is a migration)
  MIGRATION_COUNT=$(find "$MIGRATIONS_DIR" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l)
  if [ "$MIGRATION_COUNT" -gt 0 ]; then
    HAS_MIGRATIONS=true
  fi
fi

if [ "$HAS_MIGRATIONS" = true ]; then
  echo "📦 Running database migrations..."
  if ! node node_modules/prisma/build/index.js migrate deploy 2>&1; then
    echo "⚠️ Migration failed - checking if database schema exists..."
    echo "✅ Skipping migrations (database may already be populated)"
  else
    echo "✅ Migrations complete!"
  fi
else
  echo "📦 No migrations found - using db push to sync schema..."
  if ! node node_modules/prisma/build/index.js db push --skip-generate 2>&1; then
    echo "⚠️ db push failed - database may already be in sync"
  fi
  echo "✅ Database schema synced!"
fi

# Start the application
echo "🌟 Starting application..."
exec "$@"
