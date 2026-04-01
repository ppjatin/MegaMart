using MegaMart.API.DTOs;
using MegaMart.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MegaMart.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SalesController : ControllerBase
{
    private readonly ISaleService _saleService;

    public SalesController(ISaleService saleService) => _saleService = saleService;

    [HttpPost]
    public async Task<ActionResult<SaleDto>> Create(CreateSaleDto dto)
    {
        var sale = await _saleService.CreateSaleAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = sale.Id }, sale);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SaleDto>> GetById(int id)
    {
        var sale = await _saleService.GetByIdAsync(id);
        return sale == null ? NotFound() : Ok(sale);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetAll()
        => Ok(await _saleService.GetAllAsync());

    [HttpGet("daily")]
    public async Task<ActionResult<IEnumerable<SalesReportDto>>> DailyReport([FromQuery] DateTime date)
        => Ok(await _saleService.GetDailyReportAsync(date));

    [HttpGet("monthly")]
    public async Task<ActionResult<IEnumerable<SalesReportDto>>> MonthlyReport([FromQuery] int year, [FromQuery] int month)
        => Ok(await _saleService.GetMonthlyReportAsync(year, month));

    [HttpGet("customer/{customerId}")]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetByCustomer(int customerId)
        => Ok(await _saleService.GetByCustomerAsync(customerId));
}
