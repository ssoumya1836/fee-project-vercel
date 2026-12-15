@echo off
title NEXUS JDBC MySQL Backend Server
echo ==================================================
echo   NEXUS Unified Platform - Java JDBC Backend
echo ==================================================

set JAVAC_BIN=javac
set JAVA_BIN=java
if exist "C:\Program Files\Java\jdk-17\bin\javac.exe" (
    set "JAVAC_BIN=C:\Program Files\Java\jdk-17\bin\javac.exe"
    set "JAVA_BIN=C:\Program Files\Java\jdk-17\bin\java.exe"
)

echo [1/2] Compiling Java source files...
if not exist "bin" mkdir bin
dir /s /b src\main\java\*.java > sources.txt
"%JAVAC_BIN%" -encoding UTF-8 -cp "lib\mysql-connector-j.jar;src\main\java" -d bin @sources.txt

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Compilation failed. Please ensure JDK 17+ is installed.
    pause
    exit /b %ERRORLEVEL%
)

echo [2/2] Starting NEXUS Server on http://localhost:8080 ...
"%JAVA_BIN%" -cp "bin;lib\mysql-connector-j.jar" com.nexus.NexusJdbcServer

pause
