@echo off
rem PROTOTYPE - NOT FOR PRODUCTION
title Santo Stefano Violento
set SSV_APRI=1
if exist "%~dp0node.exe" ("%~dp0node.exe" "%~dp0server.js" %1) else (node "%~dp0server.js" %1)
pause
