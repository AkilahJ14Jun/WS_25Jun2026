$ErrorActionPreference = "Stop"

$ProjectRoot = $PSScriptRoot
$DeployDir = Join-Path $ProjectRoot "deploy-package"

Write-Host "Creating deploy-package directory..."
if (Test-Path $DeployDir) {
    Remove-Item -Recurse -Force $DeployDir -ErrorAction SilentlyContinue
}
New-Item -ItemType Directory -Force -Path $DeployDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $DeployDir "frontend") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $DeployDir "backend") | Out-Null

Write-Host "Building Frontend..."
Set-Location (Join-Path $ProjectRoot "frontend")
npm i
npm run build
npm run bundle

Write-Host "Building Backend..."
Set-Location (Join-Path $ProjectRoot "backend")
npm i
npm run build
npm run bundle

Write-Host "Copying Frontend bundle and assets..."
Copy-Item -Path (Join-Path $ProjectRoot "frontend/dist-server/*") -Destination (Join-Path $DeployDir "frontend") -Recurse -Force
New-Item -ItemType Directory -Force -Path (Join-Path $DeployDir "frontend/dist") | Out-Null
Copy-Item -Path (Join-Path $ProjectRoot "frontend/dist/*") -Destination (Join-Path $DeployDir "frontend/dist") -Recurse -Force

Write-Host "Copying Backend bundle..."
Copy-Item -Path (Join-Path $ProjectRoot "backend/dist/*") -Destination (Join-Path $DeployDir "backend") -Recurse -Force

Write-Host "Creating minimal package.json for Backend driver support..."
$minPackage = @{
    name = "backend-bundled"
    version = "1.0.0"
    dependencies = @{
        pg = "^8.18.0"
    }
} | ConvertTo-Json
$minPackage | Out-File -FilePath (Join-Path $DeployDir "backend/package.json") -Encoding utf8

Write-Host "Patching Backend bundle for app-root-path and node-gyp bindings..."
Write-Host "Patching Backend bundle for app-root-path and node-gyp bindings..."
$backendIndex = Join-Path $DeployDir "backend\index.js"
if (Test-Path $backendIndex) {
    # We use -Raw and then -replace to be safer than prepending
    $content = Get-Content $backendIndex -Raw
    # 1. Provide a global __dirname that points to the current process dir
    $content = "var __dirname = process.cwd();`n" + $content
    # 2. Patch app-root-path 
    $patch2 = "if (!process.argv[1]) { process.argv[1] = __dirname + require('path').sep + 'index.js'; }`n"
    $content = $content -replace "var __dirname =", ("// overridden`n" + $patch2 + "var ___unused =") 
    Set-Content -Path $backendIndex -Value $content
}

# Note: Frontend patching is no longer needed as server.js now uses path.resolve('dist')

Write-Host "Generating Environment Variables..."
$envTarget = Join-Path $DeployDir "backend\.env"
@'
PORT=3000
DB_TYPE=postgres
DB_HOST=127.0.0.1
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=clasic5
DB_NAME=weighing_scale
'@ | Out-File -FilePath $envTarget -Encoding utf8

Write-Host "Generating ecosystem.config.js..."
$ecoSystemTarget = Join-Path $DeployDir "ecosystem.config.js"
@'
module.exports = {
  apps: [
    {
      name: 'weighing-scale-backend',
      script: 'index.js',
      cwd: './backend',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        DB_TYPE: 'postgres'
      }
    },
    {
      name: 'weighing-scale-frontend',
      script: 'index.js',
      cwd: './frontend',
      env: {
        NODE_ENV: 'production',
        PORT: 5173
      }
    }
  ]
};
'@ | Out-File -FilePath $ecoSystemTarget -Encoding utf8

Write-Host "Generating README.md..."
$readmeTarget = Join-Path $DeployDir "README.md"
@'
# Weighing Scale Production Deployment

This folder contains a fully bundled production build of the Weighing Scale application. It does **not** require `node_modules` to run.

## Prerequisites
- Node.js (v20+ recommended)
- PostgreSQL
- PM2 (`npm install -g pm2`)

## Instructions

1. **Configure Backend**: Navigate to `backend/` and update the `.env` file with your database credentials. Make sure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` are correctly set.
2. **Start Services**: In this root directory (`deploy-package`), run the following command to start both the frontend and backend using PM2:
   ```bash
   pm2 start ecosystem.config.js
   ```
3. **Configure Boot Startup** (Recommended for starts on restart/power loss):
   ```powershell
   npm install -g pm2-windows-startup
   pm2-startup install
   pm2 save
   ```

## Accessing the Application
- Frontend (Application UI): [http://localhost:5173](http://localhost:5173)
- Backend API (for debugging/development): [http://localhost:3000](http://localhost:3000)
'@ | Out-File -FilePath $readmeTarget -Encoding utf8

Write-Host "Copying DEPLOYMENT_GUIDE.md..."
Copy-Item -Path (Join-Path $ProjectRoot "DEPLOYMENT_GUIDE.md") -Destination $DeployDir -Force

Set-Location $ProjectRoot

Write-Host "Deployment package created successfully at $DeployDir" -ForegroundColor Green
