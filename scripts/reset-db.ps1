# PowerShell script to reset database
# DROP và tạo lại database từ đầu

Write-Host "⚠️  WARNING: This will DROP all tables and data!" -ForegroundColor Yellow
$confirm = Read-Host "Press Enter to continue or Ctrl+C to cancel"

# Drop và tạo lại database
$env:PGPASSWORD = "blog_password"
psql -h localhost -U blog_user -d postgres -c "DROP DATABASE IF EXISTS blog_db;"
psql -h localhost -U blog_user -d postgres -c "CREATE DATABASE blog_db;"

Write-Host "✅ Database reset complete!" -ForegroundColor Green
Write-Host "Now run: npm run db:push" -ForegroundColor Cyan
