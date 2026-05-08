@echo off
cls
color 0b
title BonziWORLD FE - 2023/10/29
echo Starting up...
:a
node --stack-size=1200 index.js

cls
echo The server has crashed! Restarting the server...
goto a