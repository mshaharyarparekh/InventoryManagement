namespace InventoryManagement.Domain;

public enum TaxType
{
	None = 0,
	GST = 1,
	VAT = 2
}

public class Product
{
	public int Id { get; set; }
	public string Sku { get; set; } = string.Empty;
	public string Name { get; set; } = string.Empty;
	public string? Category { get; set; }
	public decimal UnitPrice { get; set; }
	public int ReorderLevel { get; set; }
	public bool IsActive { get; set; } = true;

	public int QuantityOnHand { get; set; }
}

public class Customer
{
	public int Id { get; set; }
	public string Name { get; set; } = string.Empty;
	public string? Phone { get; set; }
	public string? Email { get; set; }
	public string? Address { get; set; }
	public bool IsActive { get; set; } = true;
}

public class Vendor
{
	public int Id { get; set; }
	public string Name { get; set; } = string.Empty;
	public string? Phone { get; set; }
	public string? Email { get; set; }
	public string? Address { get; set; }
	public bool IsActive { get; set; } = true;
}

public enum StockTransactionType
{
	Purchase = 1,
	Sale = 2,
	AdjustmentIncrease = 3,
	AdjustmentDecrease = 4,
	ReturnFromCustomer = 5,
	ReturnToVendor = 6
}

public class StockTransaction
{
	public int Id { get; set; }
	public int ProductId { get; set; }
	public Product? Product { get; set; }
	public DateTime TransactionDate { get; set; }
	public StockTransactionType Type { get; set; }
	public int QuantityChange { get; set; }
	public string? Reference { get; set; }
}

public class Invoice
{
	public int Id { get; set; }
	public string InvoiceNumber { get; set; } = string.Empty;
	public DateTime InvoiceDate { get; set; } = DateTime.UtcNow;
	public int? CustomerId { get; set; }
	public Customer? Customer { get; set; }
	public decimal Subtotal { get; set; }
	public decimal DiscountAmount { get; set; }
	public TaxType TaxType { get; set; }
	public decimal TaxRatePercent { get; set; }
	public decimal TaxAmount { get; set; }
	public decimal TotalAmount { get; set; }
	public decimal AmountPaid { get; set; }
	public bool IsPaid => AmountPaid >= TotalAmount;

	public List<InvoiceItem> Items { get; set; } = new();
}

public class InvoiceItem
{
	public int Id { get; set; }
	public int InvoiceId { get; set; }
	public Invoice? Invoice { get; set; }
	public int ProductId { get; set; }
	public Product? Product { get; set; }
	public int Quantity { get; set; }
	public decimal UnitPrice { get; set; }
	public decimal LineDiscount { get; set; }
	public decimal LineTotal { get; set; }
}
