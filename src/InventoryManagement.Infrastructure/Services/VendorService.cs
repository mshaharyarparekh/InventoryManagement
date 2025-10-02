using InventoryManagement.Application;
using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Services;

public class VendorService : IVendorService
{
	private readonly AppDbContext _db;
	public VendorService(AppDbContext db) { _db = db; }

	public async Task<VendorDto> CreateAsync(CreateVendorRequest request, CancellationToken ct)
	{
		var e = new Vendor { Name = request.Name, Phone = request.Phone, Email = request.Email, Address = request.Address, IsActive = true };
		_db.Vendors.Add(e);
		await _db.SaveChangesAsync(ct);
		return Map(e);
	}

	public async Task DeleteAsync(int id, CancellationToken ct)
	{
		var e = await _db.Vendors.FindAsync(new object?[] { id }, ct);
		if (e is null) return;
		_db.Vendors.Remove(e);
		await _db.SaveChangesAsync(ct);
	}

	public async Task<VendorDto?> GetByIdAsync(int id, CancellationToken ct)
	{
		var e = await _db.Vendors.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
		return e is null ? null : Map(e);
	}

	public async Task<PagedResult<VendorDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct)
	{
		page = Math.Max(1, page);
		pageSize = Math.Clamp(pageSize, 1, 200);
		var q = _db.Vendors.AsNoTracking();
		if (!string.IsNullOrWhiteSpace(query))
		{
			var like = $"%{query.Trim()}%";
			q = q.Where(x => EF.Functions.Like(x.Name, like) || EF.Functions.Like(x.Phone!, like));
		}
		var total = await q.CountAsync(ct);
		var items = await q.OrderBy(x => x.Name).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);
		return new(items.Select(Map).ToList(), total);
	}

	public async Task<VendorDto> UpdateAsync(int id, UpdateVendorRequest request, CancellationToken ct)
	{
		var e = await _db.Vendors.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new KeyNotFoundException("Vendor not found");
		e.Name = request.Name; e.Phone = request.Phone; e.Email = request.Email; e.Address = request.Address; e.IsActive = request.IsActive;
		await _db.SaveChangesAsync(ct);
		return Map(e);
	}

	private static VendorDto Map(Vendor e) => new(e.Id, e.Name, e.Phone, e.Email, e.Address, e.IsActive);
} 