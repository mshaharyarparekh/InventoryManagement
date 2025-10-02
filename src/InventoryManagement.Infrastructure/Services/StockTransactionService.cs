using InventoryManagement.Application;
using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Services;

public class StockTransactionService : IStockTransactionService
{
	private readonly AppDbContext _db;

	public StockTransactionService(AppDbContext db)
	{
		_db = db;
	}

	public async Task<PagedResult<StockTransactionDto>> GetTransactionsAsync(int? productId, int page, int pageSize, CancellationToken ct)
	{
		var query = _db.StockTransactions
			.Include(st => st.Product)
			.AsQueryable();

		if (productId.HasValue)
		{
			query = query.Where(st => st.ProductId == productId.Value);
		}

		var totalCount = await query.CountAsync(ct);

		var transactions = await query
			.OrderByDescending(st => st.TransactionDate)
			.Skip((page - 1) * pageSize)
			.Take(pageSize)
			.Select(st => new StockTransactionDto(
				st.Id,
				st.ProductId,
				st.Product!.Name,
				st.TransactionDate,
				st.Type,
				st.QuantityChange,
				st.Reference
			))
			.ToListAsync(ct);

		return new PagedResult<StockTransactionDto>(transactions, totalCount);
	}
}
