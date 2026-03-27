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
echo "⏳ Waiting for Redis..."
# Redis URL format: redis://[:password]@host:port or redis://user:password@host:port
REDIS_HOST=$(echo "$REDIS_URL" | sed -n 's/.*@\([^:]*\):.*/\1/p')
REDIS_PORT=$(echo "$REDIS_URL" | sed -n 's/.*:\([0-9]*\)$/\1/p')

if [ -z "$REDIS_HOST" ]; then
  REDIS_HOST="redis"
fi
if [ -z "$REDIS_PORT" ]; then
  REDIS_PORT="6379"
fi

until nc -z "$REDIS_HOST" "$REDIS_PORT"; do
    echo "Redis is unavailable - sleeping"
    sleep 2
done
echo "✅ Redis is ready!"

# Run Prisma migrations
echo "📦 Running database migrations..."
node node_modules/prisma/build/index.js migrate deploy

echo "✅ Migrations complete!"

# Start the application
echo "🌟 Starting application..."
exec "$@"
