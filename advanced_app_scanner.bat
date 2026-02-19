@echo off
setlocal enabledelayedexpansion
title Advanced System Application Scanner
color 0B

echo ===============================================
echo       ADVANCED SYSTEM APPLICATION SCANNER
echo ===============================================
echo.
echo Performing comprehensive system scan...
echo This includes hidden, private, and system applications
echo.

:: Create temporary files
set "temp_dir=%temp%\app_scanner_%random%"
mkdir "%temp_dir%" 2>nul
set "all_apps=%temp_dir%\all_apps.txt"
set "remote_apps=%temp_dir%\remote_apps.txt"
set "browsers=%temp_dir%\browsers.txt"
set "services=%temp_dir%\services.txt"
set "processes=%temp_dir%\processes.txt"

echo [1/6] Scanning Windows Registry (64-bit applications)...
reg query "HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" /s 2>nul | findstr /i "DisplayName InstallLocation" > "%temp_dir%\reg64.txt"

echo [2/6] Scanning Windows Registry (32-bit applications)...
reg query "HKEY_LOCAL_MACHINE\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall" /s 2>nul | findstr /i "DisplayName InstallLocation" > "%temp_dir%\reg32.txt"

echo [3/6] Scanning User Registry...
reg query "HKEY_CURRENT_USER\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" /s 2>nul | findstr /i "DisplayName InstallLocation" > "%temp_dir%\reguser.txt"

echo [4/6] Scanning Windows Store Applications...
powershell -Command "Get-AppxPackage -AllUsers | Select-Object Name,PackageFullName,InstallLocation | ForEach-Object { 'UWP: ' + $_.Name + ' | ' + $_.InstallLocation }" > "%temp_dir%\uwp.txt" 2>nul

echo [5/6] Scanning Running Services...
sc query type= service state= all | findstr /i "SERVICE_NAME DISPLAY_NAME" > "%temp_dir%\services_raw.txt"

echo [6/6] Scanning Active Processes...
tasklist /fo csv | findstr /v "PID" > "%temp_dir%\processes_raw.txt"

echo.
echo [INFO] Processing and categorizing applications...

:: Process registry entries
for %%f in ("%temp_dir%\reg64.txt" "%temp_dir%\reg32.txt" "%temp_dir%\reguser.txt") do (
    if exist "%%f" (
        for /f "tokens=*" %%a in ('type "%%f"') do (
            set "line=%%a"
            echo !line! | findstr /i "DisplayName" >nul
            if !errorlevel! equ 0 (
                for /f "tokens=3*" %%b in ("!line!") do (
                    set "app_name=%%c"
                    if not "!app_name!"=="" (
                        echo REG: !app_name! >> "%all_apps%"
                    )
                )
            )
        )
    )
)

:: Process UWP apps
if exist "%temp_dir%\uwp.txt" (
    for /f "tokens=*" %%a in ('type "%temp_dir%\uwp.txt"') do (
        echo %%a >> "%all_apps%"
    )
)

:: Process services
if exist "%temp_dir%\services_raw.txt" (
    for /f "tokens=*" %%a in ('type "%temp_dir%\services_raw.txt"') do (
        set "line=%%a"
        echo !line! | findstr /i "DISPLAY_NAME" >nul
        if !errorlevel! equ 0 (
            for /f "tokens=2*" %%b in ("!line!") do (
                echo SVC: %%c >> "%all_apps%"
            )
        )
    )
)

:: Process running processes
if exist "%temp_dir%\processes_raw.txt" (
    for /f "tokens=1 delims=," %%a in ('type "%temp_dir%\processes_raw.txt"') do (
        set "proc_name=%%a"
        set "proc_name=!proc_name:"=!"
        echo PROC: !proc_name! >> "%all_apps%"
    )
)

:: Enhanced pattern matching for remote desktop applications
set "remote_patterns=teamviewer anydesk chrome.remote remotedesktop vnc logmein splashtop parsec ammyy ultraviewer supremo dwservice bomgar connectwise screenconnect realvnc tightvnc radmin dameware pcanywhere laplink gotomypc join.me zoho.assist mstsc rdc rdp nomachine x2go xrdp remmina"

:: Enhanced pattern matching for browsers
set "browser_patterns=chrome firefox edge safari opera brave vivaldi iexplore waterfox pale.moon seamonkey maxthon avant tor.browser epic.browser basilisk icecat librewolf ungoogled.chromium slimjet srware.iron comodo.dragon yandex.browser"

:: Categorize applications
set /a total_count=0
set /a remote_count=0
set /a browser_count=0

for /f "tokens=*" %%a in ('type "%all_apps%" 2^>nul ^| sort ^| findstr /v "^$"') do (
    set "app_line=%%a"
    set /a total_count+=1
    
    :: Convert to lowercase for pattern matching
    set "app_lower=!app_line!"
    call :toLowerCase app_lower
    
    :: Check for remote desktop apps
    set "found_remote=0"
    for %%p in (%remote_patterns%) do (
        echo !app_lower! | findstr /i "%%p" >nul
        if !errorlevel! equ 0 if !found_remote! equ 0 (
            set "found_remote=1"
            set /a remote_count+=1
            echo !app_line! >> "%remote_apps%"
        )
    )
    
    :: Check for browsers
    set "found_browser=0"
    for %%p in (%browser_patterns%) do (
        echo !app_lower! | findstr /i "%%p" >nul
        if !errorlevel! equ 0 if !found_browser! equ 0 (
            set "found_browser=1"
            set /a browser_count+=1
            echo !app_line! >> "%browsers%"
        )
    )
)

:: Display results
cls
echo ===============================================
echo       ADVANCED SYSTEM APPLICATION SCANNER
echo ===============================================
echo.
echo COMPREHENSIVE SCAN RESULTS:
echo ---------------------------
echo Total Items Detected: !total_count!
echo Remote Desktop Applications: !remote_count!
echo Browser Applications: !browser_count!
set /a other_count=total_count-remote_count-browser_count
echo Other Applications/Services: !other_count!
echo.
echo Scan Sources:
echo - Windows Registry (HKLM, HKCU)
echo - Windows Store/UWP Applications  
echo - System Services
echo - Running Processes
echo - Hidden and Private Applications
echo.

echo ===============================================
echo         REMOTE DESKTOP APPLICATIONS
echo ===============================================
if exist "%remote_apps%" (
    set /a counter=1
    for /f "tokens=*" %%a in ('type "%remote_apps%" 2^>nul') do (
        echo [!counter!] %%a
        set /a counter+=1
    )
    if !remote_count! equ 0 echo [INFO] No remote desktop applications detected.
) else (
    echo [INFO] No remote desktop applications detected.
)

echo.
echo ===============================================
echo           BROWSER APPLICATIONS  
echo ===============================================
if exist "%browsers%" (
    set /a counter=1
    for /f "tokens=*" %%a in ('type "%browsers%" 2^>nul') do (
        echo [!counter!] %%a
        set /a counter+=1
    )
    if !browser_count! equ 0 echo [INFO] No browser applications detected.
) else (
    echo [INFO] No browser applications detected.
)

echo.
echo ===============================================
echo              SECURITY ANALYSIS
echo ===============================================
echo.
echo Potential Security Concerns:
echo.

:: Check for multiple remote desktop tools
if !remote_count! gtr 3 (
    echo [WARNING] Multiple remote desktop applications detected (!remote_count!)
    echo           This may indicate potential security risks.
) else if !remote_count! gtr 0 (
    echo [INFO] !remote_count! remote desktop application(s) detected.
)

:: Check for multiple browsers
if !browser_count! gtr 5 (
    echo [INFO] Multiple browsers detected (!browser_count!) - Normal for power users.
) else if !browser_count! gtr 0 (
    echo [INFO] !browser_count! browser application(s) detected.
)

echo.
echo ===============================================
echo                FULL INVENTORY
echo ===============================================
echo.
echo [INFO] Complete application inventory (first 50 items):
echo.

set /a display_counter=1
for /f "tokens=*" %%a in ('type "%all_apps%" 2^>nul ^| sort') do (
    if !display_counter! leq 50 (
        echo [!display_counter!] %%a
        set /a display_counter+=1
    )
)

if !total_count! gtr 50 (
    echo.
    echo [INFO] ... and !set /a remaining=total_count-50! >nul & echo !remaining! more items.
    echo       Full list saved to: %all_apps%
)

echo.
echo ===============================================
echo                 SCAN COMPLETE
echo ===============================================
echo.
echo Temporary files location: %temp_dir%
echo Files will be automatically cleaned up on exit.
echo.

:: Cleanup
echo Cleaning up temporary files...
rmdir /s /q "%temp_dir%" 2>nul

echo.
echo Press any key to exit...
pause >nul
goto :eof

:: Function to convert to lowercase
:toLowerCase
setlocal enabledelayedexpansion
set "str=!%~1!"
for %%i in (A B C D E F G H I J K L M N O P Q R S T U V W X Y Z) do (
    set "str=!str:%%i=%%i!"
)
set "str=!str:A=a!" & set "str=!str:B=b!" & set "str=!str:C=c!" & set "str=!str:D=d!"
set "str=!str:E=e!" & set "str=!str:F=f!" & set "str=!str:G=g!" & set "str=!str:H=h!"
set "str=!str:I=i!" & set "str=!str:J=j!" & set "str=!str:K=k!" & set "str=!str:L=l!"
set "str=!str:M=m!" & set "str=!str:N=n!" & set "str=!str:O=o!" & set "str=!str:P=p!"
set "str=!str:Q=q!" & set "str=!str:R=r!" & set "str=!str:S=s!" & set "str=!str:T=t!"
set "str=!str:U=u!" & set "str=!str:V=v!" & set "str=!str:W=w!" & set "str=!str:X=x!"
set "str=!str:Y=y!" & set "str=!str:Z=z!"
endlocal & set "%~1=%str%"
goto :eof
