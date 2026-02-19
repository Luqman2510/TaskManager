@echo off
setlocal enabledelayedexpansion
title System Application Scanner
color 0A

echo ===============================================
echo          SYSTEM APPLICATION SCANNER
echo ===============================================
echo.
echo Scanning system for installed applications...
echo This may take a few moments...
echo.

:: Create temporary files for processing
set "temp_all_apps=%temp%\all_apps.txt"
set "temp_remote_apps=%temp%\remote_apps.txt"
set "temp_browsers=%temp%\browsers.txt"

:: Clear temporary files
if exist "%temp_all_apps%" del "%temp_all_apps%"
if exist "%temp_remote_apps%" del "%temp_remote_apps%"
if exist "%temp_browsers%" del "%temp_browsers%"

echo [INFO] Scanning Windows Registry for installed applications...
echo.

:: Scan registry for installed applications (64-bit)
echo Checking 64-bit applications...
reg query "HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" /s /v DisplayName 2>nul | findstr /i "DisplayName" >> "%temp_all_apps%"

:: Scan registry for installed applications (32-bit on 64-bit systems)
echo Checking 32-bit applications...
reg query "HKEY_LOCAL_MACHINE\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall" /s /v DisplayName 2>nul | findstr /i "DisplayName" >> "%temp_all_apps%"

:: Scan current user installed applications
echo Checking user-specific applications...
reg query "HKEY_CURRENT_USER\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" /s /v DisplayName 2>nul | findstr /i "DisplayName" >> "%temp_all_apps%"

:: Scan Windows Store apps (UWP apps)
echo Checking Windows Store applications...
powershell -Command "Get-AppxPackage | Select-Object Name | ForEach-Object { 'DisplayName    REG_SZ    ' + $_.Name }" >> "%temp_all_apps%" 2>nul

:: Process and clean the application list
echo.
echo [INFO] Processing application data...

:: Initialize counters
set /a total_apps=0
set /a remote_apps=0
set /a browser_apps=0

:: Define remote desktop applications (case-insensitive patterns)
set "remote_patterns=teamviewer anydesk chrome.remote.desktop remotedesktop vnc logmein splashtop parsec ammyy ultraviewer supremo dwservice bomgar connectwise screenconnect realvnc tightvnc radmin dameware pcanywhere laplink gotomypc join.me zoho.assist remote.desktop.connection mstsc rdc rdp.wrapper nomachine x2go xrdp remmina"

:: Define browser applications (case-insensitive patterns)
set "browser_patterns=chrome firefox edge safari opera brave vivaldi internet.explorer iexplore waterfox pale.moon seamonkey maxthon avant tor.browser epic.browser basilisk icecat librewolf ungoogled.chromium slimjet srware.iron comodo.dragon yandex.browser"

:: Process each line in the temporary file
for /f "tokens=*" %%a in ('type "%temp_all_apps%" 2^>nul') do (
    set "line=%%a"
    :: Extract application name after "DisplayName    REG_SZ    "
    for /f "tokens=3*" %%b in ("!line!") do (
        set "app_name=%%c"
        if not "!app_name!"=="" (
            set /a total_apps+=1
            
            :: Convert to lowercase for comparison
            set "app_lower=!app_name!"
            call :toLowerCase app_lower
            
            :: Check if it's a remote desktop application
            set "is_remote=0"
            for %%p in (%remote_patterns%) do (
                echo !app_lower! | findstr /i "%%p" >nul
                if !errorlevel! equ 0 (
                    set "is_remote=1"
                    set /a remote_apps+=1
                    echo !app_name! >> "%temp_remote_apps%"
                )
            )
            
            :: Check if it's a browser application
            set "is_browser=0"
            for %%p in (%browser_patterns%) do (
                echo !app_lower! | findstr /i "%%p" >nul
                if !errorlevel! equ 0 (
                    set "is_browser=1"
                    set /a browser_apps+=1
                    echo !app_name! >> "%temp_browsers%"
                )
            )
        )
    )
)

:: Display results
cls
echo ===============================================
echo          SYSTEM APPLICATION SCANNER
echo ===============================================
echo.
echo SCAN SUMMARY:
echo -------------
echo Total Applications Found: !total_apps!
echo Remote Desktop Apps: !remote_apps!
echo Browser Applications: !browser_apps!
echo Other Applications: !set /a other_apps=total_apps-remote_apps-browser_apps! >nul & echo !other_apps!
echo.

echo ===============================================
echo           REMOTE DESKTOP APPLICATIONS
echo ===============================================
if exist "%temp_remote_apps%" (
    if !remote_apps! gtr 0 (
        echo.
        set /a counter=1
        for /f "tokens=*" %%a in ('type "%temp_remote_apps%" 2^>nul ^| sort') do (
            echo [!counter!] %%a
            set /a counter+=1
        )
    ) else (
        echo.
        echo [INFO] No remote desktop applications detected.
    )
) else (
    echo.
    echo [INFO] No remote desktop applications detected.
)

echo.
echo ===============================================
echo             BROWSER APPLICATIONS
echo ===============================================
if exist "%temp_browsers%" (
    if !browser_apps! gtr 0 (
        echo.
        set /a counter=1
        for /f "tokens=*" %%a in ('type "%temp_browsers%" 2^>nul ^| sort') do (
            echo [!counter!] %%a
            set /a counter+=1
        )
    ) else (
        echo.
        echo [INFO] No browser applications detected.
    )
) else (
    echo.
    echo [INFO] No browser applications detected.
)

echo.
echo ===============================================
echo            ALL INSTALLED APPLICATIONS
echo ===============================================
echo.
echo [INFO] Displaying all detected applications (sorted alphabetically):
echo.

:: Display all applications sorted
set /a counter=1
for /f "tokens=*" %%a in ('type "%temp_all_apps%" 2^>nul') do (
    set "line=%%a"
    for /f "tokens=3*" %%b in ("!line!") do (
        set "app_name=%%c"
        if not "!app_name!"=="" (
            echo [!counter!] !app_name!
            set /a counter+=1
        )
    )
) | sort

echo.
echo ===============================================
echo                 SCAN COMPLETE
echo ===============================================
echo.
echo Additional Information:
echo - Hidden/Private apps: Included in scan via registry analysis
echo - Windows Store apps: Included via PowerShell AppX enumeration  
echo - System components: May appear in the full list
echo - Scan locations: HKLM\SOFTWARE, HKLM\SOFTWARE\WOW6432Node, HKCU\SOFTWARE
echo.

:: Cleanup temporary files
if exist "%temp_all_apps%" del "%temp_all_apps%"
if exist "%temp_remote_apps%" del "%temp_remote_apps%"
if exist "%temp_browsers%" del "%temp_browsers%"

echo Press any key to exit...
pause >nul
goto :eof

:: Function to convert string to lowercase
:toLowerCase
setlocal enabledelayedexpansion
set "str=!%~1!"
set "str=!str:A=a!"
set "str=!str:B=b!"
set "str=!str:C=c!"
set "str=!str:D=d!"
set "str=!str:E=e!"
set "str=!str:F=f!"
set "str=!str:G=g!"
set "str=!str:H=h!"
set "str=!str:I=i!"
set "str=!str:J=j!"
set "str=!str:K=k!"
set "str=!str:L=l!"
set "str=!str:M=m!"
set "str=!str:N=n!"
set "str=!str:O=o!"
set "str=!str:P=p!"
set "str=!str:Q=q!"
set "str=!str:R=r!"
set "str=!str:S=s!"
set "str=!str:T=t!"
set "str=!str:U=u!"
set "str=!str:V=v!"
set "str=!str:W=w!"
set "str=!str:X=x!"
set "str=!str:Y=y!"
set "str=!str:Z=z!"
endlocal & set "%~1=%str%"
goto :eof
