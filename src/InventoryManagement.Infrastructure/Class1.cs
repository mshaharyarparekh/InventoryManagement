using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure;

public class AppDbContext : DbContext
{
	public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

	public DbSet<Product> Products => Set<Product>();
	public DbSet<Customer> Customers => Set<Customer>();
	public DbSet<Vendor> Vendors => Set<Vendor>();
	public DbSet<StockTransaction> StockTransactions => Set<StockTransaction>();
	public DbSet<Invoice> Invoices => Set<Invoice>();
	public DbSet<InvoiceItem> InvoiceItems => Set<InvoiceItem>();

	protected override void OnModelCreating(ModelBuilder modelBuilder)
	{
		modelBuilder.Entity<Product>(e =>
		{
			e.Property(p => p.Sku).HasMaxLength(64);
			e.Property(p => p.Name).HasMaxLength(256);
			e.Property(p => p.UnitPrice).HasPrecision(18, 2);
		});

		modelBuilder.Entity<Customer>(e =>
		{
			e.Property(p => p.Name).HasMaxLength(256);
		});

		modelBuilder.Entity<Vendor>(e =>
		{
			e.Property(p => p.Name).HasMaxLength(256);
		});

		modelBuilder.Entity<Invoice>(e =>
		{
			e.Property(i => i.InvoiceNumber).HasMaxLength(64);
			e.Property(i => i.Subtotal).HasPrecision(18, 2);
			e.Property(i => i.DiscountAmount).HasPrecision(18, 2);
			e.Property(i => i.TaxRatePercent).HasPrecision(9, 2);
			e.Property(i => i.TaxAmount).HasPrecision(18, 2);
			e.Property(i => i.TotalAmount).HasPrecision(18, 2);
			e.Property(i => i.AmountPaid).HasPrecision(18, 2);
			
			e.HasMany(i => i.Items)
				.WithOne(ii => ii.Invoice!)
				.HasForeignKey(ii => ii.InvoiceId)
				.OnDelete(DeleteBehavior.Cascade);
		});

		modelBuilder.Entity<InvoiceItem>(e =>
		{
			e.Property(ii => ii.UnitPrice).HasPrecision(18, 2);
			e.Property(ii => ii.LineDiscount).HasPrecision(18, 2);
			e.Property(ii => ii.LineTotal).HasPrecision(18, 2);
		});
	}
}
