#!/bin/bash
echo "Starting Wholesale Inventory Management System..."
echo

echo "Starting Backend API..."
gnome-terminal -- bash -c "cd src/InventoryManagement.Api && dotnet run; exec bash" &

sleep 3

echo "Starting Frontend..."
gnome-terminal -- bash -c "cd frontend/inventory-web && npm start; exec bash" &

echo
echo "Both services are starting..."
echo "Backend API: https://localhost:5230"
echo "Frontend: http://localhost:4200"
echo
echo "Press Enter to exit..."
read
