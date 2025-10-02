# Inventory Management System

A comprehensive wholesale inventory and sales management web application built with .NET 8 Web API and Angular 18.

## Features

- **Stock Management**: Add/update/delete products, track quantity, purchase from vendors, stock adjustments, low stock alerts
- **Sales & Invoicing**: Create sales invoices with discounts, handle GST/VAT tax calculations, export invoices as PDF
- **Customers & Vendors**: CRUD operations for customer and vendor records
- **Dashboard**: Daily/weekly/monthly sales stats, top-selling items, pending payments
- **User Management**: Admin role with support for future roles (Salesperson, Accountant)

## Tech Stack

- **Backend**: .NET 8 Web API (C#)
- **Frontend**: Angular 18
- **Database**: MySQL Server
- **ORM**: Entity Framework Core
- **PDF Generation**: QuestPDF

## Local Development

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- MySQL Server

### Backend Setup
```bash
cd src/InventoryManagement.Api
dotnet restore
dotnet run
```

### Frontend Setup
```bash
cd frontend/inventory-web
npm install
ng serve
```

## Deployment

This application is configured for deployment on Railway with Docker.

### Railway Deployment
1. Connect your GitHub repository to Railway
2. Railway will automatically detect the Dockerfile and deploy
3. Add MySQL database service in Railway
4. Set environment variables for database connection

## API Endpoints

- `/api/products` - Product management
- `/api/customers` - Customer management  
- `/api/vendors` - Vendor management
- `/api/invoices` - Invoice management
- `/api/stock` - Stock transactions
- `/api/dashboard` - Dashboard statistics

## License

MIT License