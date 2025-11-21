#!/bin/bash

# Quick start script for Docker setup

echo "🚀 Starting Githard Microservices with Docker..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if .env files exist
echo "📋 Checking environment configuration..."

if [ ! -f "../githard-hardware-service/.env" ]; then
    echo "⚠️  Warning: githard-hardware-service/.env not found"
    echo "   Please copy env.template to .env and configure it"
fi

if [ ! -f "../githard-project-service/APAD-Fall2025/backend/.env" ]; then
    echo "⚠️  Warning: githard-project-service/.env not found"
    echo "   Please copy .env.example to .env and configure it"
fi

if [ ! -f "../githard-user-service/.env" ]; then
    echo "⚠️  Warning: githard-user-service/.env not found"
    echo "   Please copy .env.example to .env and configure it"
fi

echo ""
echo "🔨 Building and starting services..."
echo ""

# Build and start services
docker-compose up --build

