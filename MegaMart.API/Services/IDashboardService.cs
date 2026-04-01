using MegaMart.API.DTOs;

namespace MegaMart.API.Services;

public interface IDashboardService
{
    Task<DashboardDto> GetDashboardAsync();
}
