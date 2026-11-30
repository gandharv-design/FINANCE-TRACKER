param(
    [string]$Message = "Update application"
)

Write-Host "`n========================================================" -ForegroundColor Cyan
Write-Host "   Deploying VAULT PRO to GitHub Pages" -ForegroundColor Cyan
Write-Host "========================================================`n" -ForegroundColor Cyan

git add .
$status = (git status --porcelain)
if (-not $status) {
    Write-Host "No pending changes detected. Repository is up to date!" -ForegroundColor Yellow
} else {
    git commit -m $Message
    git push -u origin main --force
    Write-Host "`nDeployment pushed successfully!" -ForegroundColor Green
    Write-Host "Live URL: https://gandharv-design.github.io/FINANCE-TRACKER/`n" -ForegroundColor Cyan
}
