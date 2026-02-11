#!/bin/bash
# Flow - Production Deploy Script
# Run this on DigitalOcean VPS

set -e

echo "🚀 Deploying Flow to production..."

# Navigate to project directory
cd /opt/flow

# Pull latest changes
echo "📥 Pulling latest changes..."
git pull origin main

# Load environment variables
if [ ! -f .env.prod ]; then
    echo "❌ Error: .env.prod file not found!"
    echo "   Copy .env.prod.example to .env.prod and fill in the values"
    exit 1
fi

# Export env vars for docker compose
export $(grep -v '^#' .env.prod | xargs)

# Build and deploy
echo "🔨 Building containers..."
docker compose -f docker/docker-compose.prod.yml build --no-cache

echo "🛑 Stopping old containers..."
docker compose -f docker/docker-compose.prod.yml down

echo "🚢 Starting new containers..."
docker compose -f docker/docker-compose.prod.yml up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check health
echo "🏥 Checking service health..."
docker compose -f docker/docker-compose.prod.yml ps

# Run database migrations (if using Alembic)
# echo "📊 Running database migrations..."
# docker compose -f docker/docker-compose.prod.yml exec api alembic upgrade head

echo "✅ Deployment complete!"
echo "🌐 Flow is now available at https://flow.assetia.app"
