Write-Host "Starting VAULT Personal Finance Command Center on http://localhost:8080..." -ForegroundColor Cyan
Start-Process "http://localhost:8080/index.html"
python -m http.server 8080
