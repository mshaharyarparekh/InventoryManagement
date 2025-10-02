using InventoryManagement.Application;
using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Services;

public class StockService : IStockService
{
	private readonly AppDbContext _db;
	public StockService(AppDbContext db) { _db = db; }

	public async Task IncreaseFromPurchaseAsync(PurchaseStockRequest request, CancellationToken ct)
	{
		var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == request.ProductId, ct) ?? throw new KeyNotFoundException("Product not found");
		var vendor = await _db.Vendors.AnyAsync(v => v.Id == request.VendorId, ct) ? request.VendorId : throw new KeyNotFoundException("Vendor not found");
		product.QuantityOnHand += request.Quantity;
		_db.StockTransactions.Add(new StockTransaction
		{
			ProductId = product.Id,
			TransactionDate = request.Date ?? DateTime.UtcNow,
			Type = StockTransactionType.Purchase,
			QuantityChange = request.Quantity,
			Reference = request.Reference ?? $"Vendor:{vendor}"
		});
		await _db.SaveChangesAsync(ct);
	}

	public async Task AdjustAsync(AdjustStockRequest request, CancellationToken ct)
	{
		var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == request.ProductId, ct) ?? throw new KeyNotFoundException("Product not found");
		product.QuantityOnHand += request.QuantityChange;
		_db.StockTransactions.Add(new StockTransaction
		{
			ProductId = product.Id,
			TransactionDate = request.Date ?? DateTime.UtcNow,
			Type = request.QuantityChange >= 0 ? StockTransactionType.AdjustmentIncrease : StockTransactionType.AdjustmentDecrease,
			QuantityChange = request.QuantityChange,
			Reference = request.Reason
		});
		await _db.SaveChangesAsync(ct);
	}
} 