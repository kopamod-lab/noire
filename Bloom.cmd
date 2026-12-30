@echo off
cd /d "%~dp0"
set PORT=3100
echo Open http://127.0.0.1:3100/
node --env-file-if-exists=.env server.mjs
pause
