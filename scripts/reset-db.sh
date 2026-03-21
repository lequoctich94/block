#!/bin/bash
# Script to reset database - DROP và tạo lại từ đầu

echo "⚠️  WARNING: This will DROP all tables and data!"
echo "Press Ctrl+C to cancel, or Enter to continue..."
read

# Drop và tạo lại database
psql -h localhost -U blog_user -d postgres -c "DROP DATABASE IF EXISTS blog_db;"
psql -h localhost -U blog_user -d postgres -c "CREATE DATABASE blog_db;"

echo "✅ Database reset complete!"
echo "Now run: npm run db:push"
