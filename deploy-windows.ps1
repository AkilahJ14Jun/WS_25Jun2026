# deploy-windows.ps1

Write-Host "========================================="
Write-Host " Weighing Scale Production Deployment    "
Write-Host "========================================="

# 1. Start Infrastructure via Docker
Write-Host "`n[1/5] Starting Database and RabbitMQ via Docker Compose..."
docker-compose -f docker-compose.prod.yml up -d
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to start Docker Compose infrastructure. Ensure Docker Desktop is running."
    exit $LASTEXITCODE
}
Write-Host "Waiting 10 seconds for database to initialize..."
Start-Sleep -Seconds 10

# 2. Install PM2 and Serve
Write-Host "`n[2/5] Installing PM2 and Serve globally..."
npm config set fund false
npm install -g pm2 serve
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to install global npm packages. Is Node.js installed?"
    exit $LASTEXITCODE
}

# 3. Build Backend
Write-Host "`n[3/5] Building the NestJS Backend..."
Push-Location .\backend
npm install
npm run build
npm run bundle
Pop-Location

# 4. Build Frontend
Write-Host "`n[4/5] Building the React Frontend..."
Push-Location .\frontend
npm install
npm run build
npm run bundle
Pop-Location

# 5. Start Ecosystem
Write-Host "`n[5/5] Starting application via PM2..."
pm2 start ecosystem.config.js --env production
pm2 save

Write-Host "`n========================================="
Write-Host "✅ Deployment Successful!"
Write-Host "Backend API:    http://localhost:3000"
Write-Host "Frontend App:   http://localhost:5173"
Write-Host "`nUseful PM2 commands for maintenance:"
Write-Host "- View logs:    pm2 logs"
Write-Host "- Restart app:  pm2 restart all"
Write-Host "- Monitor load: pm2 monit"
Write-Host "- Scale app:    pm2 scale weighing-scale-backend +1"
Write-Host "========================================="
