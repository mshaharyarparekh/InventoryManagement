using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Seed;

public static class SeedData
{
	public static async Task EnsureSeedDataAsync(AppDbContext db, CancellationToken ct = default)
	{
		await db.Database.MigrateAsync(ct);

		if (!await db.Products.AnyAsync(ct))
		{
			var products = new List<Product>
			{
				new Product { Sku = "BULB-9W", Name = "LED Bulb 9W", Category = "Bulbs", UnitPrice = 65, ReorderLevel = 50, QuantityOnHand = 200 },
				new Product { Sku = "BULB-12W", Name = "LED Bulb 12W", Category = "Bulbs", UnitPrice = 85, ReorderLevel = 50, QuantityOnHand = 150 },
				new Product { Sku = "TUBE-20W", Name = "LED Tubelight 20W", Category = "Tubelights", UnitPrice = 180, ReorderLevel = 30, QuantityOnHand = 100 }
			};
			db.Products.AddRange(products);
		}

		if (!await db.Customers.AnyAsync(ct))
		{
			db.Customers.AddRange(
				new Customer { Name = "Walk-in Customer" },
				new Customer { Name = "ABC Traders", Phone = "9999999999" }
			);
		}

		if (!await db.Vendors.AnyAsync(ct))
		{
			db.Vendors.AddRange(
				new Vendor { Name = "Bright Lights Co." },
				new Vendor { Name = "Electro Wholesale" }
			);
		}

		await db.SaveChangesAsync(ct);
	}
} 