using InventoryManagement.Application;
using InventoryManagement.Infrastructure;
using InventoryManagement.Infrastructure.Seed;
using InventoryManagement.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Accept string enums in JSON
builder.Services.ConfigureHttpJsonOptions(options =>
{
	options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

// Build connection string for Railway or local development
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrEmpty(connectionString))
{
	// Check if we're running on Railway (production)
	var mysqlHost = Environment.GetEnvironmentVariable("MYSQL_HOST");
	if (!string.IsNullOrEmpty(mysqlHost))
	{
		// Railway environment
		var mysqlPort = Environment.GetEnvironmentVariable("MYSQL_PORT") ?? "3306";
		var mysqlDatabase = Environment.GetEnvironmentVariable("MYSQL_DATABASE") ?? "railway";
		var mysqlUser = Environment.GetEnvironmentVariable("MYSQL_USER") ?? "root";
		var mysqlPassword = Environment.GetEnvironmentVariable("MYSQL_PASSWORD") ?? "";
		
		connectionString = $"server={mysqlHost};port={mysqlPort};database={mysqlDatabase};user={mysqlUser};password={mysqlPassword};TreatTinyAsBoolean=true;";
	}
	else
	{
		// Local development
		connectionString = "server=localhost;port=3306;database=inventory_db;user=root;password=Password123!;TreatTinyAsBoolean=true;";
	}
}

// Explicit server version to avoid AutoDetect connecting at design time
var serverVersion = ServerVersion.Create(new Version(8, 0, 0), Pomelo.EntityFrameworkCore.MySql.Infrastructure.ServerType.MySql);

builder.Services.AddDbContext<AppDbContext>(options =>
{
	options.UseMySql(connectionString, serverVersion);
});

// DI
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<IVendorService, VendorService>();
builder.Services.AddScoped<IStockService, StockService>();
builder.Services.AddScoped<IStockTransactionService, StockTransactionService>();
builder.Services.AddScoped<IInvoiceService, InvoiceService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();

var app = builder.Build();

// Migrate and seed
using (var scope = app.Services.CreateScope())
{
	var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
	await SeedData.EnsureSeedDataAsync(db);
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
	app.UseSwagger();
	app.UseSwaggerUI();
}

app.UseCors("AllowAll");
app.UseHttpsRedirection();

// Products endpoints
app.MapPost("/api/products", async (IProductService svc, CreateProductRequest req, CancellationToken ct) =>
{
	var created = await svc.CreateAsync(req, ct);
	return Results.Created($"/api/products/{created.Id}", created);
});

app.MapGet("/api/products/{id:int}", async (int id, IProductService svc, CancellationToken ct) =>
{
	var item = await svc.GetByIdAsync(id, ct);
	return item is null ? Results.NotFound() : Results.Ok(item);
});

app.MapGet("/api/products", async (string? query, int page, int pageSize, IProductService svc, CancellationToken ct) =>
{
	var result = await svc.SearchAsync(query, page, pageSize, ct);
	return Results.Ok(result);
});

app.MapPut("/api/products/{id:int}", async (int id, IProductService svc, UpdateProductRequest req, CancellationToken ct) =>
{
	var updated = await svc.UpdateAsync(id, req, ct);
	return Results.Ok(updated);
});

app.MapDelete("/api/products/{id:int}", async (int id, IProductService svc, CancellationToken ct) =>
{
	await svc.DeleteAsync(id, ct);
	return Results.NoContent();
});

app.MapGet("/api/products/low-stock", async (IProductService svc, CancellationToken ct) =>
{
	var items = await svc.GetLowStockAsync(ct);
	return Results.Ok(items);
});

// Customers endpoints
app.MapPost("/api/customers", async (ICustomerService svc, CreateCustomerRequest req, CancellationToken ct) => Results.Created("", await svc.CreateAsync(req, ct)));
app.MapGet("/api/customers/{id:int}", async (int id, ICustomerService svc, CancellationToken ct) => (await svc.GetByIdAsync(id, ct)) is { } c ? Results.Ok(c) : Results.NotFound());
app.MapGet("/api/customers", async (string? query, int page, int pageSize, ICustomerService svc, CancellationToken ct) => Results.Ok(await svc.SearchAsync(query, page, pageSize, ct)));
app.MapPut("/api/customers/{id:int}", async (int id, ICustomerService svc, UpdateCustomerRequest req, CancellationToken ct) => Results.Ok(await svc.UpdateAsync(id, req, ct)));
app.MapDelete("/api/customers/{id:int}", async (int id, ICustomerService svc, CancellationToken ct) => { await svc.DeleteAsync(id, ct); return Results.NoContent(); });

// Vendors endpoints
app.MapPost("/api/vendors", async (IVendorService svc, CreateVendorRequest req, CancellationToken ct) => Results.Created("", await svc.CreateAsync(req, ct)));
app.MapGet("/api/vendors/{id:int}", async (int id, IVendorService svc, CancellationToken ct) => (await svc.GetByIdAsync(id, ct)) is { } v ? Results.Ok(v) : Results.NotFound());
app.MapGet("/api/vendors", async (string? query, int page, int pageSize, IVendorService svc, CancellationToken ct) => Results.Ok(await svc.SearchAsync(query, page, pageSize, ct)));
app.MapPut("/api/vendors/{id:int}", async (int id, IVendorService svc, UpdateVendorRequest req, CancellationToken ct) => Results.Ok(await svc.UpdateAsync(id, req, ct)));
app.MapDelete("/api/vendors/{id:int}", async (int id, IVendorService svc, CancellationToken ct) => { await svc.DeleteAsync(id, ct); return Results.NoContent(); });

// Stock endpoints
app.MapPost("/api/stock/purchase", async (IStockService svc, PurchaseStockRequest req, CancellationToken ct) => { await svc.IncreaseFromPurchaseAsync(req, ct); return Results.NoContent(); });
app.MapPost("/api/stock/adjust", async (IStockService svc, AdjustStockRequest req, CancellationToken ct) => { await svc.AdjustAsync(req, ct); return Results.NoContent(); });
app.MapGet("/api/stock/transactions", async (int? productId, int page, int pageSize, IStockTransactionService svc, CancellationToken ct) => Results.Ok(await svc.GetTransactionsAsync(productId, page, pageSize, ct)));

// Invoices endpoints
app.MapPost("/api/invoices", async (IInvoiceService svc, CreateInvoiceRequest req, CancellationToken ct) => Results.Created("", await svc.CreateAsync(req, ct)));
app.MapGet("/api/invoices/{id:int}", async (int id, IInvoiceService svc, CancellationToken ct) => (await svc.GetByIdAsync(id, ct)) is { } i ? Results.Ok(i) : Results.NotFound());
app.MapGet("/api/invoices", async (string? query, int page, int pageSize, IInvoiceService svc, CancellationToken ct) => Results.Ok(await svc.SearchAsync(query, page, pageSize, ct)));
app.MapGet("/api/invoices/{id:int}/pdf", async (int id, IInvoiceService svc, CancellationToken ct) => Results.File(await svc.GetInvoicePdfAsync(id, ct), "application/pdf", $"invoice-{id}.pdf"));

// Dashboard endpoint
app.MapGet("/api/dashboard", async (IDashboardService svc, CancellationToken ct) => Results.Ok(await svc.GetAsync(ct)));

// Debug endpoint to check invoice count
app.MapGet("/api/debug/invoices", async (AppDbContext db, CancellationToken ct) => 
{
	var count = await db.Invoices.CountAsync(ct);
	var totalAmount = await db.Invoices.SumAsync(i => (decimal?)i.TotalAmount, ct) ?? 0m;
	var todayCount = await db.Invoices.CountAsync(i => i.InvoiceDate >= DateTime.Today, ct);
	return Results.Ok(new { count, totalAmount, todayCount });
});

app.Run();
