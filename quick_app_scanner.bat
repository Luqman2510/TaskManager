@echo off
setlocal enabledelayedexpansion
title Quick Application Scanner
color 0E

echo ===============================================
echo           QUICK APPLICATION SCANNER
echo ===============================================
echo.

:: Quick scan counters
set /a total=0
set /a remote=0
set /a browsers=0

echo Performing quick system scan...
echo.

echo ===============================================
echo         REMOTE DESKTOP APPLICATIONS
echo ===============================================
echo.

:: Check for common remote desktop applications
set "remote_found=0"

:: TeamViewer
reg query "HKLM\SOFTWARE\TeamViewer" >nul 2>&1
if !errorlevel! equ 0 (
    echo [FOUND] TeamViewer
    set /a remote+=1
    set "remote_found=1"
)

:: AnyDesk
reg query "HKLM\SOFTWARE\AnyDesk" >nul 2>&1
if !errorlevel! equ 0 (
    echo [FOUND] AnyDesk
    set /a remote+=1
    set "remote_found=1"
)

:: Chrome Remote Desktop
reg query "HKLM\SOFTWARE\Google\Chrome Remote Desktop" >nul 2>&1
if !errorlevel! equ 0 (
    echo [FOUND] Chrome Remote Desktop
    set /a remote+=1
    set "remote_found=1"
)

:: VNC variants
for %%v in ("RealVNC" "TightVNC" "UltraVNC") do (
    reg query "HKLM\SOFTWARE\%%~v" >nul 2>&1
    if !errorlevel! equ 0 (
        echo [FOUND] %%~v
        set /a remote+=1
        set "remote_found=1"
    )
)

:: LogMeIn
reg query "HKLM\SOFTWARE\LogMeIn" >nul 2>&1
if !errorlevel! equ 0 (
    echo [FOUND] LogMeIn
    set /a remote+=1
    set "remote_found=1"
)

:: Splashtop
reg query "HKLM\SOFTWARE\Splashtop" >nul 2>&1
if !errorlevel! equ 0 (
    echo [FOUND] Splashtop
    set /a remote+=1
    set "remote_found=1"
)

:: Windows Remote Desktop
reg query "HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server" /v fDenyTSConnections >nul 2>&1
if !errorlevel! equ 0 (
    echo [FOUND] Windows Remote Desktop (Built-in)
    set /a remote+=1
    set "remote_found=1"
)

if !remote_found! equ 0 (
    echo [INFO] No remote desktop applications detected.
)

echo.
echo ===============================================
echo             BROWSER APPLICATIONS
echo ===============================================
echo.

set "browser_found=0"

:: Google Chrome
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    echo [FOUND] Google Chrome
    set /a browsers+=1
    set "browser_found=1"
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    echo [FOUND] Google Chrome ^(32-bit^)
    set /a browsers+=1
    set "browser_found=1"
)

:: Mozilla Firefox
if exist "%ProgramFiles%\Mozilla Firefox\firefox.exe" (
    echo [FOUND] Mozilla Firefox
    set /a browsers+=1
    set "browser_found=1"
)
if exist "%ProgramFiles(x86)%\Mozilla Firefox\firefox.exe" (
    echo [FOUND] Mozilla Firefox ^(32-bit^)
    set /a browsers+=1
    set "browser_found=1"
)

:: Microsoft Edge
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    echo [FOUND] Microsoft Edge
    set /a browsers+=1
    set "browser_found=1"
)

:: Internet Explorer
if exist "%ProgramFiles%\Internet Explorer\iexplore.exe" (
    echo [FOUND] Internet Explorer
    set /a browsers+=1
    set "browser_found=1"
)

:: Opera
if exist "%ProgramFiles%\Opera\opera.exe" (
    echo [FOUND] Opera
    set /a browsers+=1
    set "browser_found=1"
)
if exist "%ProgramFiles(x86)%\Opera\opera.exe" (
    echo [FOUND] Opera ^(32-bit^)
    set /a browsers+=1
    set "browser_found=1"
)

:: Brave Browser
if exist "%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe" (
    echo [FOUND] Brave Browser
    set /a browsers+=1
    set "browser_found=1"
)

:: Vivaldi
if exist "%ProgramFiles%\Vivaldi\Application\vivaldi.exe" (
    echo [FOUND] Vivaldi
    set /a browsers+=1
    set "browser_found=1"
)
if exist "%ProgramFiles(x86)%\Vivaldi\Application\vivaldi.exe" (
    echo [FOUND] Vivaldi ^(32-bit^)
    set /a browsers+=1
    set "browser_found=1"
)

if !browser_found! equ 0 (
    echo [INFO] No additional browsers detected beyond system defaults.
)

echo.
echo ===============================================
echo              QUICK INVENTORY
echo ===============================================
echo.
echo Scanning installed programs...
echo.

:: Quick registry scan for installed programs
echo TOP 20 INSTALLED APPLICATIONS:
echo.
set /a counter=1
for /f "tokens=3*" %%a in ('reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" /s /v DisplayName 2^>nul ^| findstr "DisplayName" ^| sort') do (
    if !counter! leq 20 (
        set "app_name=%%b"
        if not "!app_name!"=="" (
            echo [!counter!] !app_name!
            set /a counter+=1
            set /a total+=1
        )
    )
)

echo.
echo ===============================================
echo               SCAN SUMMARY
echo ===============================================
echo.
echo Remote Desktop Applications: !remote!
echo Browser Applications: !browsers!
echo Sample Applications Shown: 20
echo.
echo [INFO] This is a quick scan. For comprehensive results,
echo        run 'system_app_scanner.bat' or 'advanced_app_scanner.bat'
echo.

:: Security recommendations
if !remote! gtr 2 (
    echo [WARNING] Multiple remote desktop tools detected.
    echo           Review security settings and access controls.
    echo.
)

if !remote! gtr 0 (
    echo [SECURITY TIP] Remote desktop applications detected.
    echo                Ensure they are properly configured and secured.
    echo.
)

echo ===============================================
echo                SCAN COMPLETE
echo ===============================================
echo.
echo For detailed analysis, use:
echo - system_app_scanner.bat     ^(Standard scan^)
echo - advanced_app_scanner.bat   ^(Comprehensive scan^)
echo.
echo Press any key to exit...
pause >nul
