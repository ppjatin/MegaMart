using MegaMart.API.DTOs;
using MegaMart.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MegaMart.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PurchasesController : ControllerBase
{
    private readonly IPurchaseService _purchaseService;

    public PurchasesController(IPurchaseService purchaseService) => _purchaseService = purchaseService;

    [HttpPost]
    public async Task<ActionResult<PurchaseDto>> Create(CreatePurchaseDto dto)
    {
        var purchase = await _purchaseService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = purchase.Id }, purchase);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PurchaseDto>>> GetAll()
        => Ok(await _purchaseService.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<PurchaseDto>> GetById(int id)
    {
        var purchase = await _purchaseService.GetByIdAsync(id);
        return purchase == null ? NotFound() : Ok(purchase);
    }

    [HttpGet("supplier/{supplierId}")]
    public async Task<ActionResult<IEnumerable<PurchaseDto>>> GetBySupplier(int supplierId)
        => Ok(await _purchaseService.GetBySupplierAsync(supplierId));

    [HttpPost("{id}/payment")]
    public async Task<ActionResult<PurchasePaymentDto>> AddPayment(int id, AddPaymentDto dto)
        => Ok(await _purchaseService.AddPaymentAsync(id, dto));

    [HttpGet("ledger")]
    public async Task<ActionResult<IEnumerable<SupplierLedgerDto>>> GetAllLedgers()
        => Ok(await _purchaseService.GetAllSupplierLedgersAsync());

    [HttpGet("ledger/{supplierId}")]
    public async Task<ActionResult<SupplierLedgerDto>> GetSupplierLedger(int supplierId)
    {
        var ledger = await _purchaseService.GetSupplierLedgerAsync(supplierId);
        return ledger == null ? NotFound() : Ok(ledger);
    }
}
