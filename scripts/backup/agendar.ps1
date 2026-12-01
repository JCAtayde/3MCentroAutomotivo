# Agenda o backup diário do sistema da oficina no Agendador de Tarefas do Windows.
# Rodar uma vez neste computador:  powershell -ExecutionPolicy Bypass -File scripts\backup\agendar.ps1
# Para tirar:                       Unregister-ScheduledTask -TaskName "Backup sistema 3M" -Confirm:$false
# Roda todo dia às 12:30; se o computador estiver desligado nessa hora, roda assim que ligar.

$cmd = Join-Path $PSScriptRoot 'backup.cmd'
$acao = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -WindowStyle Hidden -Command `"& '$cmd' --motivo agendado`""
$quando = New-ScheduledTaskTrigger -Daily -At '12:30'
$opcoes = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 1) -RunOnlyIfNetworkAvailable
Register-ScheduledTask -TaskName 'Backup sistema 3M' -Description 'Cópia diária do banco e das fotos do sistema da oficina (scripts\backup\backup.mjs). Resultado em C:\SITES\Dados oficina\Backup do sistema\backup.log' -Action $acao -Trigger $quando -Settings $opcoes -Force | Out-Null
Get-ScheduledTask -TaskName 'Backup sistema 3M' | Get-ScheduledTaskInfo | Select-Object TaskName, NextRunTime
