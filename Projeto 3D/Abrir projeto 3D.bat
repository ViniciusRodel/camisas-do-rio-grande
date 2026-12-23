@echo off
title Camisas do Rio Grande - projeto 3D
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0projeto\servidor.ps1"
if errorlevel 1 pause
