@echo off
title Cloudflare Tunnel Launcher
cd /d %~dp0



echo 🚀 Launching Cloudflare Tunnel...
node cf-tunnel.js
pause
