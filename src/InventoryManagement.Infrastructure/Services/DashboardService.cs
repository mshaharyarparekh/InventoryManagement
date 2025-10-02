using InventoryManagement.Application;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Services;

public class DashboardService : IDashboardService
{
	private readonly AppDbContext _db;
	public DashboardService(AppDbContext db) { _db = db; }

	public async Task<DashboardDto> GetAsync(CancellationToken ct)
	{
		var now = DateTime.Now;
		var startOfDay = now.Date;
		var startOfWeek = startOfDay.AddDays(-(int)startOfDay.DayOfWeek);
		var startOfMonth = new DateTime(startOfDay.Year, startOfDay.Month, 1);

		var todaySales = await _db.Invoices.AsNoTracking().Where(i => i.InvoiceDate >= startOfDay).SumAsync(i => (decimal?)i.TotalAmount, ct) ?? 0m;
		var weekSales = await _db.Invoices.AsNoTracking().Where(i => i.InvoiceDate >= startOfWeek).SumAsync(i => (decimal?)i.TotalAmount, ct) ?? 0m;
		var monthSales = await _db.Invoices.AsNoTracking().Where(i => i.InvoiceDate >= startOfMonth).SumAsync(i => (decimal?)i.TotalAmount, ct) ?? 0m;

		var topSelling = await _db.InvoiceItems.AsNoTracking()
			.GroupBy(ii => new { ii.ProductId, ii.Product!.Name })
			.Select(g => new TopSellingItemDto(g.Key.ProductId, g.Key.Name, g.Sum(x => x.Quantity)))
			.OrderByDescending(x => x.QuantitySold)
			.Take(10)
			.ToListAsync(ct);

		var pendingPayments = await _db.Invoices.AsNoTracking().Where(i => i.AmountPaid < i.TotalAmount).SumAsync(i => (decimal?)(i.TotalAmount - i.AmountPaid), ct) ?? 0m;

		return new DashboardDto(new SalesSummaryDto(todaySales, weekSales, monthSales), topSelling, pendingPayments);
	}
} 