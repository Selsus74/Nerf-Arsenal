#!/bin/sh
set -e

echo "Running Prisma migrations..."
npm run db:init
npm run db:push

echo "Starting application..."
npm run start