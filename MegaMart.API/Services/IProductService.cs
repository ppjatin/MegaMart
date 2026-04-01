using MegaMart.API.DTOs;

namespace MegaMart.API.Services;

public interface IProductService
{
    Task<IEnumerable<ProductDto>> GetAllAsync();
    Task<ProductDto?> GetByIdAsync(int id);
    Task<ProductDto?> GetByBarcodeAsync(string barcode);
    Task<IEnumerable<ProductDto>> SearchAsync(string term);
    Task<ProductDto> CreateAsync(CreateProductDto dto);
    Task<ProductDto> UpdateAsync(int id, UpdateProductDto dto);
    Task DeleteAsync(int id);
    Task<IEnumerable<InventoryReportDto>> GetInventoryReportAsync(int lowStockThreshold = 10);
}
