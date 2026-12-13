@echo off
setlocal
set "server="
for %%J in (jwebserver.exe) do set "server=%%~$PATH:J"
if not defined server if exist "%JAVA_HOME%\bin\jwebserver.exe" set "server=%JAVA_HOME%\bin\jwebserver.exe"
if not defined server for /d %%D in ("%USERPROFILE%\.p2\pool\plugins\org.eclipse.justj.openjdk.hotspot.jre.full.win32.x86_64_*") do if exist "%%D\jre\bin\jwebserver.exe" set "server=%%D\jre\bin\jwebserver.exe"
if not defined server (
    echo Cannot find jwebserver.exe. Add the bin folder of JDK 18 or newer to PATH.
    pause
    exit /b 1
)
echo Open http://127.0.0.1:8173/ after the server starts. Close this window to stop it.
"%server%" -b 127.0.0.1 -p 8173 -d "%~dp0."
if errorlevel 1 (
    pause
    exit /b 1
)