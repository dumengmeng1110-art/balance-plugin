# Restart DSH detached: kills the port-3080 process tree, then relaunches the server.
Start-Sleep -Seconds 8
$conn = Get-NetTCPConnection -LocalPort 3080 -State Listen -ErrorAction SilentlyContinue
foreach ($c in $conn) { & taskkill /PID $c.OwningProcess /T /F | Out-Null }
Start-Sleep -Seconds 3
Start-Process -FilePath 'C:\Users\Administrator\Documents\deepseek\launcher\server.cmd' -WindowStyle Hidden
