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

# Run Prisma migrations
echo "📦 Running database migrations..."
node node_modules/prisma/build/index.js migrate deploy

echo "✅ Migrations complete!"

# Start the application
echo "🌟 Starting application..."
exec "$@"
