using MegaMart.API.DTOs;

namespace MegaMart.API.Services;

public interface ISupplierService
{
    Task<IEnumerable<SupplierDto>> GetAllAsync();
    Task<SupplierDto?> GetByIdAsync(int id);
    Task<SupplierDto> CreateAsync(CreateSupplierDto dto);
    Task<SupplierDto> UpdateAsync(int id, CreateSupplierDto dto);
    Task DeleteAsync(int id);
}
