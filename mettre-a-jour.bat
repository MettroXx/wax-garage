@echo off
setlocal
cd /d "%~dp0"

where git >nul 2>&1
if errorlevel 1 (
  echo Git n'est pas installe ou absent du PATH.
  pause
  exit /b 1
)

git add .
git diff --cached --quiet
if not errorlevel 1 (
  echo Aucun changement a publier.
  pause
  exit /b 0
)

git commit -m "mise a jour"
git push

echo.
echo Mise a jour publiee.
pause
