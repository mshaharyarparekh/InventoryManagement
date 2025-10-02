using InventoryManagement.Application;
using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Services;

public class CustomerService : ICustomerService
{
	private readonly AppDbContext _db;
	public CustomerService(AppDbContext db) { _db = db; }

	public async Task<CustomerDto> CreateAsync(CreateCustomerRequest request, CancellationToken ct)
	{
		var e = new Customer { Name = request.Name, Phone = request.Phone, Email = request.Email, Address = request.Address, IsActive = true };
		_db.Customers.Add(e);
		await _db.SaveChangesAsync(ct);
		return Map(e);
	}

	public async Task DeleteAsync(int id, CancellationToken ct)
	{
		var e = await _db.Customers.FindAsync(new object?[] { id }, ct);
		if (e is null) return;
		_db.Customers.Remove(e);
		await _db.SaveChangesAsync(ct);
	}

	public async Task<CustomerDto?> GetByIdAsync(int id, CancellationToken ct)
	{
		var e = await _db.Customers.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
		return e is null ? null : Map(e);
	}

	public async Task<PagedResult<CustomerDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct)
	{
		page = Math.Max(1, page);
		pageSize = Math.Clamp(pageSize, 1, 200);
		var q = _db.Customers.AsNoTracking();
		if (!string.IsNullOrWhiteSpace(query))
		{
			var like = $"%{query.Trim()}%";
			q = q.Where(x => EF.Functions.Like(x.Name, like) || EF.Functions.Like(x.Phone!, like));
		}
		var total = await q.CountAsync(ct);
		var items = await q.OrderBy(x => x.Name).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);
		return new(items.Select(Map).ToList(), total);
	}

	public async Task<CustomerDto> UpdateAsync(int id, UpdateCustomerRequest request, CancellationToken ct)
	{
		var e = await _db.Customers.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new KeyNotFoundException("Customer not found");
		e.Name = request.Name; e.Phone = request.Phone; e.Email = request.Email; e.Address = request.Address; e.IsActive = request.IsActive;
		await _db.SaveChangesAsync(ct);
		return Map(e);
	}

	private static CustomerDto Map(Customer e) => new(e.Id, e.Name, e.Phone, e.Email, e.Address, e.IsActive);
} 