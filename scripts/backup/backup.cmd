@echo off
rem Backup do sistema da oficina (banco + fotos das OS). O Agendador do Windows chama este arquivo.
rem Resultado: C:\SITES\Dados oficina\Backup do sistema\backup.log
chcp 65001 >nul
cd /d "%~dp0..\.."
node scripts\backup\backup.mjs %*
exit /b %errorlevel%
