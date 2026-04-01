using MegaMart.API.DTOs;

namespace MegaMart.API.Services;

public interface IPurchaseService
{
    Task<PurchaseDto> CreateAsync(CreatePurchaseDto dto);
    Task<PurchaseDto?> GetByIdAsync(int id);
    Task<IEnumerable<PurchaseDto>> GetAllAsync();
    Task<IEnumerable<PurchaseDto>> GetBySupplierAsync(int supplierId);
    Task<PurchasePaymentDto> AddPaymentAsync(int purchaseId, AddPaymentDto dto);
    Task<SupplierLedgerDto?> GetSupplierLedgerAsync(int supplierId);
    Task<IEnumerable<SupplierLedgerDto>> GetAllSupplierLedgersAsync();
}
