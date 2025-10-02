using InventoryManagement.Application;
using InventoryManagement.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Infrastructure.Services;

public class InvoiceService : IInvoiceService
{
	private readonly AppDbContext _db;
	public InvoiceService(AppDbContext db) { _db = db; }

	public async Task<InvoiceDto> CreateAsync(CreateInvoiceRequest request, CancellationToken ct)
	{
		if (request.Items == null || request.Items.Count == 0)
			throw new InvalidOperationException("Invoice must have at least one item");

		var invoice = new Invoice
		{
			InvoiceNumber = await GenerateInvoiceNumberAsync(ct),
			InvoiceDate = request.InvoiceDate ?? DateTime.UtcNow,
			CustomerId = request.CustomerId,
			DiscountAmount = request.DiscountAmount,
			TaxType = request.TaxType,
			TaxRatePercent = request.TaxRatePercent,
		};

		decimal subtotal = 0m;
		foreach (var itemReq in request.Items)
		{
			var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == itemReq.ProductId, ct)
				?? throw new KeyNotFoundException($"Product not found: {itemReq.ProductId}");

			if (itemReq.Quantity <= 0) throw new InvalidOperationException("Quantity must be > 0");
			if (itemReq.UnitPrice < 0) throw new InvalidOperationException("UnitPrice must be >= 0");

			var lineTotal = (itemReq.UnitPrice * itemReq.Quantity) - itemReq.LineDiscount;
			invoice.Items.Add(new InvoiceItem
			{
				ProductId = product.Id,
				Quantity = itemReq.Quantity,
				UnitPrice = itemReq.UnitPrice,
				LineDiscount = itemReq.LineDiscount,
				LineTotal = lineTotal
			});
			subtotal += lineTotal;

			// Deduct stock and add stock transaction
			product.QuantityOnHand -= itemReq.Quantity;
			_db.StockTransactions.Add(new StockTransaction
			{
				ProductId = product.Id,
				TransactionDate = invoice.InvoiceDate,
				Type = StockTransactionType.Sale,
				QuantityChange = -itemReq.Quantity,
				Reference = invoice.InvoiceNumber
			});
		}

		invoice.Subtotal = subtotal;
		invoice.TaxAmount = CalculateTax(subtotal - invoice.DiscountAmount, invoice.TaxType, invoice.TaxRatePercent);
		invoice.TotalAmount = Math.Max(0m, subtotal - invoice.DiscountAmount + invoice.TaxAmount);
		invoice.AmountPaid = request.AmountPaid;

		_db.Invoices.Add(invoice);
		await _db.SaveChangesAsync(ct);

		return await MapAsync(invoice.Id, ct) ?? throw new InvalidOperationException("Failed to load created invoice");
	}

	public async Task<InvoiceDto?> GetByIdAsync(int id, CancellationToken ct)
		=> await MapAsync(id, ct);

	public async Task<PagedResult<InvoiceDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct)
	{
		page = Math.Max(1, page);
		pageSize = Math.Clamp(pageSize, 1, 200);
		IQueryable<Invoice> q = _db.Invoices.AsNoTracking().Include(i => i.Customer).Include(i => i.Items).ThenInclude(ii => ii.Product);
		if (!string.IsNullOrWhiteSpace(query))
		{
			var like = $"%{query.Trim()}%";
			q = q.Where(i => EF.Functions.Like(i.InvoiceNumber, like) || (i.Customer != null && EF.Functions.Like(i.Customer.Name, like)));
		}
		var total = await q.CountAsync(ct);
		var pageItems = await q.OrderByDescending(i => i.InvoiceDate).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);
		return new(pageItems.Select(Map).ToList(), total);
	}

	public async Task<byte[]> GetInvoicePdfAsync(int id, CancellationToken ct)
	{
		var dto = await MapAsync(id, ct) ?? throw new KeyNotFoundException("Invoice not found");
		return Pdf.InvoicePdfGenerator.Generate(dto);
	}

	private static decimal CalculateTax(decimal taxable, TaxType type, decimal rate)
	{
		if (type == TaxType.None || rate <= 0) return 0m;
		return Math.Round(taxable * (rate / 100m), 2, MidpointRounding.AwayFromZero);
	}

	private async Task<string> GenerateInvoiceNumberAsync(CancellationToken ct)
	{
		var today = DateTime.UtcNow.ToString("yyyyMMdd");
		var countToday = await _db.Invoices.CountAsync(i => i.InvoiceDate.Date == DateTime.UtcNow.Date, ct);
		return $"INV-{today}-{countToday + 1:0000}";
	}

	private async Task<InvoiceDto?> MapAsync(int id, CancellationToken ct)
	{
		var i = await _db.Invoices.AsNoTracking().Include(x => x.Customer).Include(x => x.Items).ThenInclude(ii => ii.Product).FirstOrDefaultAsync(x => x.Id == id, ct);
		return i is null ? null : Map(i);
	}

	private static InvoiceDto Map(Invoice i)
	{
		var items = i.Items.Select(ii => new InvoiceItemDto(ii.Id, ii.ProductId, ii.Product?.Name ?? "", ii.Quantity, ii.UnitPrice, ii.LineDiscount, ii.LineTotal)).ToList();
		return new InvoiceDto(i.Id, i.InvoiceNumber, i.InvoiceDate, i.CustomerId, i.Customer?.Name, i.Subtotal, i.DiscountAmount, i.TaxType, i.TaxRatePercent, i.TaxAmount, i.TotalAmount, i.AmountPaid, i.IsPaid, items);
	}
} 