using MegaMart.API.DTOs;

namespace MegaMart.API.Services;

public interface ISaleService
{
    Task<SaleDto> CreateSaleAsync(CreateSaleDto dto);
    Task<SaleDto?> GetByIdAsync(int id);
    Task<IEnumerable<SaleDto>> GetAllAsync();
    Task<IEnumerable<SalesReportDto>> GetDailyReportAsync(DateTime date);
    Task<IEnumerable<SalesReportDto>> GetMonthlyReportAsync(int year, int month);
    Task<IEnumerable<SaleDto>> GetByCustomerAsync(int customerId);
}
