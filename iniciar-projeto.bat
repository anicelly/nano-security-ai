@echo off
cd /d "%~dp0"
set PORT=3021
node backend\src\server.js
