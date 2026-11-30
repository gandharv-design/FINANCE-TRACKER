@echo off
echo ========================================================
echo   Deploying VAULT PRO to GitHub Pages
echo ========================================================
set /p commit_msg="Enter commit message (or press Enter for default): "
if "%commit_msg%"=="" set commit_msg=Update application

git add .
git commit -m "%commit_msg%"
git push origin main

echo.
echo ========================================================
echo   Changes pushed! GitHub Pages will update shortly at:
echo   https://gandharv-design.github.io/FINANCE-TRACKER/
echo ========================================================
pause
