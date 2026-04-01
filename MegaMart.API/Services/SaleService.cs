using MegaMart.API.Data;
using MegaMart.API.DTOs;
using MegaMart.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace MegaMart.API.Services;

public class SaleService : ISaleService
{
    private readonly AppDbContext _context;

    public SaleService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<SaleDto> CreateSaleAsync(CreateSaleDto dto)
    {
        // Calculate totals
        decimal totalAmount = 0;
        var saleItems = new List<SaleItem>();

        foreach (var item in dto.Items)
        {
            var product = await _context.Products.FindAsync(item.ProductId)
                ?? throw new KeyNotFoundException($"Product {item.ProductId} not found");

            if (product.Stock < item.Quantity)
                throw new InvalidOperationException($"Insufficient stock for {product.Name}. Available: {product.Stock}");

            var unitPrice = item.SellPrice ?? product.Price;
            var lineTotal = unitPrice * item.Quantity;
            totalAmount += lineTotal;

            saleItems.Add(new SaleItem
            {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                Price = unitPrice,
                Total = lineTotal
            });

            // Deduct stock
            product.Stock -= item.Quantity;
        }

        var gstAmount = (totalAmount - dto.Discount) * dto.GstPercent / 100;
        var netAmount = totalAmount - dto.Discount + gstAmount;

        var sale = new Sale
        {
            TotalAmount = totalAmount,
            Discount = dto.Discount,
            GstAmount = gstAmount,
            NetAmount = netAmount,
            CustomerId = dto.CustomerId,
            CreatedAt = DateTime.UtcNow,
            SaleItems = saleItems
        };

        _context.Sales.Add(sale);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(sale.Id) ?? throw new Exception("Failed to create sale");
    }

    public async Task<SaleDto?> GetByIdAsync(int id)
    {
        var sale = await _context.Sales
            .Include(s => s.SaleItems).ThenInclude(si => si.Product)
            .Include(s => s.Customer)
            .FirstOrDefaultAsync(s => s.Id == id);

        return sale == null ? null : MapToDto(sale);
    }

    public async Task<IEnumerable<SaleDto>> GetAllAsync()
    {
        var sales = await _context.Sales
            .Include(s => s.SaleItems).ThenInclude(si => si.Product)
            .Include(s => s.Customer)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();

        return sales.Select(MapToDto);
    }

    public async Task<IEnumerable<SalesReportDto>> GetDailyReportAsync(DateTime date)
    {
        // Convert IST date range to UTC for comparison
        var istZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
        var startLocal = date.Date;
        var endLocal = startLocal.AddDays(1);
        var startUtc = TimeZoneInfo.ConvertTimeToUtc(startLocal, istZone);
        var endUtc = TimeZoneInfo.ConvertTimeToUtc(endLocal, istZone);

        var sales = await _context.Sales
            .Where(s => s.CreatedAt >= startUtc && s.CreatedAt < endUtc)
            .ToListAsync();

        if (sales.Count == 0) return Enumerable.Empty<SalesReportDto>();

        return new List<SalesReportDto>
        {
            new SalesReportDto
            {
                Date = date.Date,
                TotalTransactions = sales.Count,
                TotalSales = sales.Sum(s => s.TotalAmount),
                TotalDiscount = sales.Sum(s => s.Discount),
                TotalGst = sales.Sum(s => s.GstAmount),
                NetSales = sales.Sum(s => s.NetAmount)
            }
        };
    }

    public async Task<IEnumerable<SalesReportDto>> GetMonthlyReportAsync(int year, int month)
    {
        var istZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
        var startLocal = new DateTime(year, month, 1);
        var endLocal = startLocal.AddMonths(1);
        var startUtc = TimeZoneInfo.ConvertTimeToUtc(startLocal, istZone);
        var endUtc = TimeZoneInfo.ConvertTimeToUtc(endLocal, istZone);

        var sales = await _context.Sales
            .Where(s => s.CreatedAt >= startUtc && s.CreatedAt < endUtc)
            .ToListAsync();

        return sales
            .GroupBy(s => TimeZoneInfo.ConvertTimeFromUtc(s.CreatedAt, istZone).Date)
            .Select(g => new SalesReportDto
            {
                Date = g.Key,
                TotalTransactions = g.Count(),
                TotalSales = g.Sum(s => s.TotalAmount),
                TotalDiscount = g.Sum(s => s.Discount),
                TotalGst = g.Sum(s => s.GstAmount),
                NetSales = g.Sum(s => s.NetAmount)
            })
            .OrderBy(r => r.Date)
            .ToList();
    }

    public async Task<IEnumerable<SaleDto>> GetByCustomerAsync(int customerId)
    {
        var sales = await _context.Sales
            .Include(s => s.SaleItems).ThenInclude(si => si.Product)
            .Include(s => s.Customer)
            .Where(s => s.CustomerId == customerId)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();

        return sales.Select(MapToDto);
    }

    private static SaleDto MapToDto(Sale sale) => new()
    {
        Id = sale.Id,
        TotalAmount = sale.TotalAmount,
        Discount = sale.Discount,
        GstAmount = sale.GstAmount,
        NetAmount = sale.NetAmount,
        CustomerId = sale.CustomerId,
        CustomerName = sale.Customer?.Name,
        CreatedAt = sale.CreatedAt,
        Items = sale.SaleItems.Select(si => new SaleItemDto
        {
            ProductId = si.ProductId,
            ProductName = si.Product?.Name ?? "",
            Quantity = si.Quantity,
            Price = si.Price,
            Total = si.Total
        }).ToList()
    };
}
