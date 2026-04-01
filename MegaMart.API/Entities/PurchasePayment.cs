using System.ComponentModel.DataAnnotations.Schema;

namespace MegaMart.API.Entities;

public class PurchasePayment
{
    public int Id { get; set; }

    public int PurchaseId { get; set; }
    public Purchase Purchase { get; set; } = null!;

    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }

    public string PaymentMethod { get; set; } = "Cash"; // Cash, UPI, Bank Transfer

    public string? Notes { get; set; }

    public DateTime PaidAt { get; set; } = DateTime.UtcNow;
}
