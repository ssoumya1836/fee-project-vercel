# NEXUS JDBC MySQL Backend Runner (PowerShell)
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  NEXUS Unified Platform - Java JDBC Backend" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

$javacExe = "C:\Program Files\Java\jdk-17\bin\javac.exe"
$javaExe  = "C:\Program Files\Java\jdk-17\bin\java.exe"
if (-not (Test-Path $javacExe)) { $javacExe = "javac" }
if (-not (Test-Path $javaExe))  { $javaExe = "java" }

Write-Host "[1/2] Compiling Java source files..." -ForegroundColor Yellow
if (-not (Test-Path "bin")) {
    New-Item -ItemType Directory -Path "bin" | Out-Null
}

Get-ChildItem -Path "src\main\java" -Recurse -Filter "*.java" |
    ForEach-Object { "`"$($_.FullName.Replace('\', '/'))`"" } |
    Out-File -FilePath "sources.txt" -Encoding ascii

& $javacExe -encoding UTF-8 -cp "lib/mysql-connector-j.jar;src/main/java" -d "bin" "@sources.txt"

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Java compilation failed." -ForegroundColor Red
    exit $LASTEXITCODE
}

Write-Host "[2/2] Starting NEXUS Server on http://localhost:8080 ..." -ForegroundColor Green
& $javaExe -cp "bin;lib/mysql-connector-j.jar" com.nexus.NexusJdbcServer
