$prof = "$env:TEMP\chrome_dev_prof"
if (!(Test-Path $prof)) { New-Item -ItemType Directory -Force -Path $prof }

$targetDir = "$env:LOCALAPPDATA\Google\Chrome\User Data"
if (!(Test-Path $targetDir)) { New-Item -ItemType Directory -Force -Path $targetDir }

Write-Output "Starting Chrome with remote debugging on port 9222..."
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$chromeProcess = Start-Process -FilePath $chromePath -ArgumentList `
  "--remote-debugging-port=9222", `
  "--remote-allow-origins=*", `
  "--user-data-dir=`"$prof`"", `
  "--no-first-run", `
  "--no-default-browser-check", `
  "http://localhost:8080/index.html" `
  -PassThru

# Poll for DevTools version
$connected = $false
for ($i = 0; $i -lt 15; $i++) {
  Start-Sleep -Milliseconds 800
  try {
    $version = Invoke-RestMethod -Uri "http://127.0.0.1:9222/json/version" -TimeoutSec 2
    if ($version -and $version.webSocketDebuggerUrl) {
      $wsUrl = $version.webSocketDebuggerUrl
      $browserPath = $wsUrl.Substring($wsUrl.IndexOf("/devtools/browser/"))
      $portFile = Join-Path $targetDir "DevToolsActivePort"
      [System.IO.File]::WriteAllLines($portFile, @("9222", $browserPath), [System.Text.Encoding]::ASCII)
      Write-Output "DevToolsActivePort successfully written to $portFile"
      $connected = $true
      break
    }
  } catch {
    Write-Output "Waiting for Chrome DevTools endpoint... ($i)"
  }
}

if ($connected) {
  Write-Output "Chrome DevTools is live and ready."
  # Keep process alive
  $chromeProcess.WaitForExit()
} else {
  Write-Error "Failed to connect to Chrome DevTools"
}
