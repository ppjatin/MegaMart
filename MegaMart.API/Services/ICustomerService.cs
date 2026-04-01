using MegaMart.API.DTOs;

namespace MegaMart.API.Services;

public interface ICustomerService
{
    Task<IEnumerable<CustomerDto>> GetAllAsync();
    Task<CustomerDto?> GetByIdAsync(int id);
    Task<IEnumerable<CustomerDto>> SearchAsync(string term);
    Task<CustomerDto> CreateAsync(CreateCustomerDto dto);
    Task<CustomerDto> UpdateAsync(int id, CreateCustomerDto dto);
    Task DeleteAsync(int id);
}
