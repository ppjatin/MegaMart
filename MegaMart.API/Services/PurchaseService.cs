using MegaMart.API.Data;
using MegaMart.API.DTOs;
using MegaMart.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace MegaMart.API.Services;

public class PurchaseService : IPurchaseService
{
    private readonly AppDbContext _context;

    public PurchaseService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<PurchaseDto> CreateAsync(CreatePurchaseDto dto)
    {
        var supplier = await _context.Suppliers.FindAsync(dto.SupplierId)
            ?? throw new KeyNotFoundException($"Supplier {dto.SupplierId} not found");

        var purchaseItems = new List<PurchaseItem>();
        decimal totalAmount = 0;

        foreach (var item in dto.Items)
        {
            var product = await _context.Products.FindAsync(item.ProductId)
                ?? throw new KeyNotFoundException($"Product {item.ProductId} not found");

            var lineTotal = item.CostPrice * item.Quantity;
            totalAmount += lineTotal;

            purchaseItems.Add(new PurchaseItem
            {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                CostPrice = item.CostPrice,
                Total = lineTotal,
                QuantitySold = 0
            });

            // Add stock to product
            product.Stock += item.Quantity;
        }

        var purchase = new Purchase
        {
            SupplierId = dto.SupplierId,
            TotalAmount = totalAmount,
            PaidAmount = 0,
            Status = "Unpaid",
            Notes = dto.Notes,
            CreatedAt = DateTime.UtcNow,
            PurchaseItems = purchaseItems
        };

        _context.Purchases.Add(purchase);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(purchase.Id) ?? throw new Exception("Failed to create purchase");
    }

    public async Task<PurchaseDto?> GetByIdAsync(int id)
    {
        var purchase = await _context.Purchases
            .Include(p => p.Supplier)
            .Include(p => p.PurchaseItems).ThenInclude(pi => pi.Product)
            .Include(p => p.Payments)
            .FirstOrDefaultAsync(p => p.Id == id);

        return purchase == null ? null : MapToDto(purchase);
    }

    public async Task<IEnumerable<PurchaseDto>> GetAllAsync()
    {
        var purchases = await _context.Purchases
            .Include(p => p.Supplier)
            .Include(p => p.PurchaseItems).ThenInclude(pi => pi.Product)
            .Include(p => p.Payments)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return purchases.Select(MapToDto);
    }

    public async Task<IEnumerable<PurchaseDto>> GetBySupplierAsync(int supplierId)
    {
        var purchases = await _context.Purchases
            .Include(p => p.Supplier)
            .Include(p => p.PurchaseItems).ThenInclude(pi => pi.Product)
            .Include(p => p.Payments)
            .Where(p => p.SupplierId == supplierId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return purchases.Select(MapToDto);
    }

    public async Task<PurchasePaymentDto> AddPaymentAsync(int purchaseId, AddPaymentDto dto)
    {
        var purchase = await _context.Purchases
            .Include(p => p.Payments)
            .FirstOrDefaultAsync(p => p.Id == purchaseId)
            ?? throw new KeyNotFoundException($"Purchase {purchaseId} not found");

        var balance = purchase.TotalAmount - purchase.PaidAmount;
        if (dto.Amount > balance)
            throw new InvalidOperationException($"Payment amount exceeds balance of {balance}");

        var payment = new PurchasePayment
        {
            PurchaseId = purchaseId,
            Amount = dto.Amount,
            PaymentMethod = dto.PaymentMethod,
            Notes = dto.Notes,
            PaidAt = DateTime.UtcNow
        };

        _context.PurchasePayments.Add(payment);

        purchase.PaidAmount += dto.Amount;
        purchase.Status = purchase.PaidAmount >= purchase.TotalAmount ? "Paid"
            : purchase.PaidAmount > 0 ? "Partial" : "Unpaid";

        await _context.SaveChangesAsync();

        return new PurchasePaymentDto
        {
            Id = payment.Id,
            Amount = payment.Amount,
            PaymentMethod = payment.PaymentMethod,
            Notes = payment.Notes,
            PaidAt = payment.PaidAt
        };
    }

    public async Task<SupplierLedgerDto?> GetSupplierLedgerAsync(int supplierId)
    {
        var supplier = await _context.Suppliers.FindAsync(supplierId);
        if (supplier == null) return null;

        var purchases = await _context.Purchases
            .Include(p => p.Supplier)
            .Include(p => p.PurchaseItems).ThenInclude(pi => pi.Product)
            .Include(p => p.Payments)
            .Where(p => p.SupplierId == supplierId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return new SupplierLedgerDto
        {
            SupplierId = supplier.Id,
            SupplierName = supplier.Name,
            SupplierPhone = supplier.Phone,
            TotalPurchases = purchases.Count,
            TotalAmount = purchases.Sum(p => p.TotalAmount),
            TotalPaid = purchases.Sum(p => p.PaidAmount),
            TotalBalance = purchases.Sum(p => p.TotalAmount - p.PaidAmount),
            Purchases = purchases.Select(MapToDto).ToList()
        };
    }

    public async Task<IEnumerable<SupplierLedgerDto>> GetAllSupplierLedgersAsync()
    {
        var suppliers = await _context.Suppliers
            .Include(s => s.Purchases)
            .ToListAsync();

        return suppliers.Select(s => new SupplierLedgerDto
        {
            SupplierId = s.Id,
            SupplierName = s.Name,
            SupplierPhone = s.Phone,
            TotalPurchases = s.Purchases.Count,
            TotalAmount = s.Purchases.Sum(p => p.TotalAmount),
            TotalPaid = s.Purchases.Sum(p => p.PaidAmount),
            TotalBalance = s.Purchases.Sum(p => p.TotalAmount - p.PaidAmount)
        });
    }

    private static PurchaseDto MapToDto(Purchase purchase) => new()
    {
        Id = purchase.Id,
        SupplierId = purchase.SupplierId,
        SupplierName = purchase.Supplier?.Name ?? "",
        SupplierPhone = purchase.Supplier?.Phone ?? "",
        TotalAmount = purchase.TotalAmount,
        PaidAmount = purchase.PaidAmount,
        BalanceAmount = purchase.TotalAmount - purchase.PaidAmount,
        Status = purchase.Status,
        Notes = purchase.Notes,
        CreatedAt = purchase.CreatedAt,
        Items = purchase.PurchaseItems.Select(pi => new PurchaseItemDto
        {
            Id = pi.Id,
            ProductId = pi.ProductId,
            ProductName = pi.Product?.Name ?? "",
            Barcode = pi.Product?.Barcode ?? "",
            Quantity = pi.Quantity,
            CostPrice = pi.CostPrice,
            Total = pi.Total,
            QuantitySold = pi.QuantitySold,
            QuantityRemaining = pi.Quantity - pi.QuantitySold
        }).ToList(),
        Payments = purchase.Payments.Select(pp => new PurchasePaymentDto
        {
            Id = pp.Id,
            Amount = pp.Amount,
            PaymentMethod = pp.PaymentMethod,
            Notes = pp.Notes,
            PaidAt = pp.PaidAt
        }).OrderByDescending(pp => pp.PaidAt).ToList()
    };
}
