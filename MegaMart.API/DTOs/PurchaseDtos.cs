using System.ComponentModel.DataAnnotations;

namespace MegaMart.API.DTOs;

public class PurchaseDto
{
    public int Id { get; set; }
    public int SupplierId { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public string SupplierPhone { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<PurchaseItemDto> Items { get; set; } = new();
    public List<PurchasePaymentDto> Payments { get; set; } = new();
}

public class PurchaseItemDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string Barcode { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal CostPrice { get; set; }
    public decimal Total { get; set; }
    public int QuantitySold { get; set; }
    public int QuantityRemaining { get; set; }
}

public class PurchasePaymentDto
{
    public int Id { get; set; }
    public decimal Amount { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime PaidAt { get; set; }
}

public class CreatePurchaseDto
{
    [Required]
    public int SupplierId { get; set; }

    public string? Notes { get; set; }

    [Required, MinLength(1)]
    public List<CreatePurchaseItemDto> Items { get; set; } = new();
}

public class CreatePurchaseItemDto
{
    [Required]
    public int ProductId { get; set; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }

    [Range(0, double.MaxValue)]
    public decimal CostPrice { get; set; }
}

public class AddPaymentDto
{
    [Range(0.01, double.MaxValue)]
    public decimal Amount { get; set; }

    public string PaymentMethod { get; set; } = "Cash";
    public string? Notes { get; set; }
}

public class SupplierLedgerDto
{
    public int SupplierId { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public string SupplierPhone { get; set; } = string.Empty;
    public int TotalPurchases { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal TotalPaid { get; set; }
    public decimal TotalBalance { get; set; }
    public List<PurchaseDto> Purchases { get; set; } = new();
}
