@echo off
setlocal
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$root = '%~dp0'; $port = 4173; $data = Join-Path $root 'data'; New-Item -ItemType Directory -Force -Path $data | Out-Null; $pidFile = Join-Path $data 'devill-studio.pid'; $ok = $false; try { $r = Invoke-WebRequest -UseBasicParsing ('http://127.0.0.1:' + $port + '/api/health') -TimeoutSec 2; $ok = ($r.StatusCode -eq 200) } catch {}; if (-not $ok) { $out = Join-Path $data 'server.log'; $err = Join-Path $data 'server.err.log'; $p = Start-Process -FilePath 'node' -ArgumentList 'server.mjs' -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput $out -RedirectStandardError $err -PassThru; Set-Content -Path $pidFile -Value $p.Id -Encoding ascii; for ($i = 0; $i -lt 20; $i++) { Start-Sleep -Milliseconds 500; try { $r = Invoke-WebRequest -UseBasicParsing ('http://127.0.0.1:' + $port + '/api/health') -TimeoutSec 2; if ($r.StatusCode -eq 200) { $ok = $true; break } } catch {} }; if (-not $ok) { Write-Host 'Devill Studio failed to start. Check data/server.err.log.'; exit 1 } }; Start-Process ('http://127.0.0.1:' + $port + '/')"

endlocal
