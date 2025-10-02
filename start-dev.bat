@echo off
echo Starting Wholesale Inventory Management System...
echo.

echo Starting Backend API...
start "Backend API" cmd /k "cd src\InventoryManagement.Api && dotnet run"

timeout /t 3 /nobreak > nul

echo Starting Frontend...
start "Frontend" cmd /k "cd frontend\inventory-web && npm start"

echo.
echo Both services are starting...
echo Backend API: https://localhost:5230
echo Frontend: http://localhost:4200
echo.
echo Press any key to exit...
pause > nul
