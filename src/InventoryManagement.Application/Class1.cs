using InventoryManagement.Domain;

namespace InventoryManagement.Application;

public record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount);

public record ProductDto(int Id, string Sku, string Name, string? Category, decimal UnitPrice, int QuantityOnHand, int ReorderLevel, bool IsActive);
public record CreateProductRequest(string Sku, string Name, string? Category, decimal UnitPrice, int ReorderLevel);
public record UpdateProductRequest(string Sku, string Name, string? Category, decimal UnitPrice, int ReorderLevel, bool IsActive);

public interface IProductService
{
	Task<ProductDto> CreateAsync(CreateProductRequest request, CancellationToken ct);
	Task<ProductDto> UpdateAsync(int id, UpdateProductRequest request, CancellationToken ct);
	Task DeleteAsync(int id, CancellationToken ct);
	Task<ProductDto?> GetByIdAsync(int id, CancellationToken ct);
	Task<PagedResult<ProductDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct);
	Task<IEnumerable<ProductDto>> GetLowStockAsync(CancellationToken ct);
}

// Customers
public record CustomerDto(int Id, string Name, string? Phone, string? Email, string? Address, bool IsActive);
public record CreateCustomerRequest(string Name, string? Phone, string? Email, string? Address);
public record UpdateCustomerRequest(string Name, string? Phone, string? Email, string? Address, bool IsActive);

public interface ICustomerService
{
	Task<CustomerDto> CreateAsync(CreateCustomerRequest request, CancellationToken ct);
	Task<CustomerDto> UpdateAsync(int id, UpdateCustomerRequest request, CancellationToken ct);
	Task DeleteAsync(int id, CancellationToken ct);
	Task<CustomerDto?> GetByIdAsync(int id, CancellationToken ct);
	Task<PagedResult<CustomerDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct);
}

// Vendors
public record VendorDto(int Id, string Name, string? Phone, string? Email, string? Address, bool IsActive);
public record CreateVendorRequest(string Name, string? Phone, string? Email, string? Address);
public record UpdateVendorRequest(string Name, string? Phone, string? Email, string? Address, bool IsActive);

public interface IVendorService
{
	Task<VendorDto> CreateAsync(CreateVendorRequest request, CancellationToken ct);
	Task<VendorDto> UpdateAsync(int id, UpdateVendorRequest request, CancellationToken ct);
	Task DeleteAsync(int id, CancellationToken ct);
	Task<VendorDto?> GetByIdAsync(int id, CancellationToken ct);
	Task<PagedResult<VendorDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct);
}

// Stock operations
public record PurchaseStockRequest(int ProductId, int VendorId, int Quantity, decimal UnitCost, DateTime? Date = null, string? Reference = null);
public record AdjustStockRequest(int ProductId, int QuantityChange, string Reason, DateTime? Date = null);

public interface IStockService
{
	Task IncreaseFromPurchaseAsync(PurchaseStockRequest request, CancellationToken ct);
	Task AdjustAsync(AdjustStockRequest request, CancellationToken ct);
}

// Invoicing
public record InvoiceItemRequest(int ProductId, int Quantity, decimal UnitPrice, decimal LineDiscount);
public record CreateInvoiceRequest(int? CustomerId, decimal DiscountAmount, TaxType TaxType, decimal TaxRatePercent, IReadOnlyList<InvoiceItemRequest> Items, DateTime? InvoiceDate = null, decimal AmountPaid = 0);
public record InvoiceDto(int Id, string InvoiceNumber, DateTime InvoiceDate, int? CustomerId, string? CustomerName, decimal Subtotal, decimal DiscountAmount, TaxType TaxType, decimal TaxRatePercent, decimal TaxAmount, decimal TotalAmount, decimal AmountPaid, bool IsPaid, IReadOnlyList<InvoiceItemDto> Items);
public record InvoiceItemDto(int Id, int ProductId, string ProductName, int Quantity, decimal UnitPrice, decimal LineDiscount, decimal LineTotal);

public interface IInvoiceService
{
	Task<InvoiceDto> CreateAsync(CreateInvoiceRequest request, CancellationToken ct);
	Task<InvoiceDto?> GetByIdAsync(int id, CancellationToken ct);
	Task<PagedResult<InvoiceDto>> SearchAsync(string? query, int page, int pageSize, CancellationToken ct);
	Task<byte[]> GetInvoicePdfAsync(int id, CancellationToken ct);
}

// Dashboard
public record SalesSummaryDto(decimal Today, decimal ThisWeek, decimal ThisMonth);
public record TopSellingItemDto(int ProductId, string ProductName, int QuantitySold);
public record DashboardDto(SalesSummaryDto Sales, IReadOnlyList<TopSellingItemDto> TopSellingItems, decimal PendingPayments);

public record StockTransactionDto(int Id, int ProductId, string ProductName, DateTime TransactionDate, StockTransactionType Type, int QuantityChange, string? Reference);
public interface IStockTransactionService
{
	Task<PagedResult<StockTransactionDto>> GetTransactionsAsync(int? productId, int page, int pageSize, CancellationToken ct);
}

public interface IDashboardService
{
	Task<DashboardDto> GetAsync(CancellationToken ct);
}
