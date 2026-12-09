@echo off
setlocal
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$root = '%~dp0'; $port = 4173; $pidFile = Join-Path $root 'data\devill-studio.pid'; $legacyPidFile = Join-Path $root 'data\forma-studio.pid'; $targets = @(); foreach ($file in @($pidFile, $legacyPidFile)) { if (Test-Path $file) { $candidate = Get-Content $file -ErrorAction SilentlyContinue | Select-Object -First 1; if ($candidate -match '^\d+$') { $proc = Get-CimInstance Win32_Process -Filter ('ProcessId=' + [int]$candidate) -ErrorAction SilentlyContinue; if ($proc -and $proc.CommandLine -match 'server\.mjs') { $targets += [int]$candidate } } } }; $listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; foreach ($procId in $listeners) { if ($procId) { $targets += [int]$procId } }; $targets = $targets | Sort-Object -Unique; foreach ($procId in $targets) { if ($procId -and $procId -ne $PID) { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue } }; Remove-Item $pidFile, $legacyPidFile -Force -ErrorAction SilentlyContinue; if ($targets.Count -gt 0) { 'Devill Studio stopped.' } else { 'Devill Studio is not running.' }"

endlocal
