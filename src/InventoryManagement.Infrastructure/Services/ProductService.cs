using InventoryManagement.Application;
using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Services;

public class ProductService : IProductService
{
	private readonly AppDbContext _dbContext;

	public ProductService(AppDbContext dbContext)
	{
		_dbContext = dbContext;
	}

	public async Task<ProductDto> CreateAsync(CreateProductRequest request, CancellationToken ct)
	{
		var entity = new Product
		{
			Sku = request.Sku,
			Name = request.Name,
			Category = request.Category,
			UnitPrice = request.UnitPrice,
			ReorderLevel = request.ReorderLevel,
			QuantityOnHand = 0,
			IsActive = true
		};
		_dbContext.Products.Add(entity);
		await _dbContext.SaveChangesAsync(ct);
		return Map(entity);
	}

	public async Task DeleteAsync(int id, CancellationToken ct)
	{
		var entity = await _dbContext.Products.FindAsync(new object?[] { id }, ct);
		if (entity is null) return;
		_dbContext.Products.Remove(entity);
		await _dbContext.SaveChangesAsync(ct);
	}

	public async Task<ProductDto?> GetByIdAsync(int id, CancellationToken ct)
	{
		var e = await _dbContext.Products.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
		return e is null ? null : Map(e);
	}

	public async Task<IEnumerable<ProductDto>> GetLowStockAsync(CancellationToken ct)
	{
		var items = await _dbContext.Products.AsNoTracking()
			.Where(p => p.IsActive && p.QuantityOnHand <= p.ReorderLevel)
			.OrderBy(p => p.Name)
			.ToListAsync(ct);
		return items.Select(Map);
	}

	public async Task<PagedResult<ProductDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct)
	{
		page = Math.Max(1, page);
		pageSize = Math.Clamp(pageSize, 1, 200);

		var q = _dbContext.Products.AsNoTracking();
		if (!string.IsNullOrWhiteSpace(query))
		{
			var like = $"%{query.Trim()}%";
			q = q.Where(p => EF.Functions.Like(p.Name, like) || EF.Functions.Like(p.Sku, like));
		}

		var total = await q.CountAsync(ct);
		var items = await q.OrderBy(p => p.Name)
			.Skip((page - 1) * pageSize)
			.Take(pageSize)
			.ToListAsync(ct);

		return new PagedResult<ProductDto>(items.Select(Map).ToList(), total);
	}

	public async Task<ProductDto> UpdateAsync(int id, UpdateProductRequest request, CancellationToken ct)
	{
		var entity = await _dbContext.Products.FirstOrDefaultAsync(x => x.Id == id, ct)
			?? throw new KeyNotFoundException("Product not found");

		entity.Sku = request.Sku;
		entity.Name = request.Name;
		entity.Category = request.Category;
		entity.UnitPrice = request.UnitPrice;
		entity.ReorderLevel = request.ReorderLevel;
		entity.IsActive = request.IsActive;
		await _dbContext.SaveChangesAsync(ct);
		return Map(entity);
	}

	private static ProductDto Map(Product e) => new(
		e.Id, e.Sku, e.Name, e.Category, e.UnitPrice, e.QuantityOnHand, e.ReorderLevel, e.IsActive);
} 