using MegaMart.API.Data;
using MegaMart.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace MegaMart.API.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;

    public DashboardService(AppDbContext context)
    {
        _context = context;
    }

    private static readonly TimeZoneInfo IstZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");

    public async Task<DashboardDto> GetDashboardAsync()
    {
        var nowIst = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, IstZone);
        var today = nowIst.Date;
        var monthStart = new DateTime(today.Year, today.Month, 1);
        var last7Days = today.AddDays(-6);

        var salesActivity = await GetSalesActivityAsync(today, monthStart);
        var inventorySummary = await GetInventorySummaryAsync();
        var topSellingProducts = await GetTopSellingProductsAsync(monthStart);
        var recentSales = await GetRecentSalesAsync();
        var categorySales = await GetCategorySalesAsync(monthStart);
        var salesTrend = await GetSalesTrendAsync(last7Days);

        return new DashboardDto
        {
            SalesActivity = salesActivity,
            InventorySummary = inventorySummary,
            TopSellingProducts = topSellingProducts,
            RecentSales = recentSales,
            CategoryWiseSales = categorySales,
            SalesTrend = salesTrend
        };
    }

    private async Task<SalesActivityDto> GetSalesActivityAsync(DateTime today, DateTime monthStart)
    {
        var todayStartUtc = TimeZoneInfo.ConvertTimeToUtc(today, IstZone);
        var todayEndUtc = TimeZoneInfo.ConvertTimeToUtc(today.AddDays(1), IstZone);
        var monthStartUtc = TimeZoneInfo.ConvertTimeToUtc(monthStart, IstZone);

        var todaySales = await _context.Sales
            .Where(s => s.CreatedAt >= todayStartUtc && s.CreatedAt < todayEndUtc)
            .ToListAsync();

        var monthlySales = await _context.Sales
            .Where(s => s.CreatedAt >= monthStartUtc)
            .ToListAsync();

        return new SalesActivityDto
        {
            TodaySales = todaySales.Sum(s => s.TotalAmount),
            TodayTransactions = todaySales.Count,
            TodayDiscount = todaySales.Sum(s => s.Discount),
            TodayNetSales = todaySales.Sum(s => s.NetAmount),
            MonthlySales = monthlySales.Sum(s => s.NetAmount),
            MonthlyTransactions = monthlySales.Count
        };
    }

    private async Task<InventorySummaryDto> GetInventorySummaryAsync()
    {
        var products = await _context.Products.ToListAsync();

        return new InventorySummaryDto
        {
            TotalProducts = products.Count,
            TotalCategories = await _context.Categories.CountAsync(),
            LowStockItems = products.Count(p => p.Stock > 0 && p.Stock <= 10),
            OutOfStockItems = products.Count(p => p.Stock == 0),
            TotalStockValue = products.Sum(p => p.Price * p.Stock),
            TotalCustomers = await _context.Customers.CountAsync(),
            TotalSuppliers = await _context.Suppliers.CountAsync()
        };
    }

    private async Task<List<TopSellingProductDto>> GetTopSellingProductsAsync(DateTime monthStart)
    {
        var monthStartUtc = TimeZoneInfo.ConvertTimeToUtc(monthStart, IstZone);
        var saleItems = await _context.SaleItems
            .Include(si => si.Product).ThenInclude(p => p.Category)
            .Include(si => si.Sale)
            .Where(si => si.Sale.CreatedAt >= monthStartUtc)
            .ToListAsync();

        return saleItems
            .GroupBy(si => new { si.ProductId, si.Product.Name, CategoryName = si.Product.Category.Name })
            .Select(g => new TopSellingProductDto
            {
                ProductId = g.Key.ProductId,
                ProductName = g.Key.Name,
                CategoryName = g.Key.CategoryName,
                TotalQuantitySold = g.Sum(si => si.Quantity),
                TotalRevenue = g.Sum(si => si.Total)
            })
            .OrderByDescending(x => x.TotalQuantitySold)
            .Take(5)
            .ToList();
    }

    private async Task<List<RecentSaleDto>> GetRecentSalesAsync()
    {
        var sales = await _context.Sales
            .Include(s => s.Customer)
            .Include(s => s.SaleItems)
            .OrderByDescending(s => s.CreatedAt)
            .Take(10)
            .ToListAsync();

        return sales.Select(s => new RecentSaleDto
        {
            Id = s.Id,
            CustomerName = s.Customer?.Name ?? "Walk-in",
            NetAmount = s.NetAmount,
            ItemCount = s.SaleItems.Count,
            CreatedAt = s.CreatedAt
        }).ToList();
    }

    private async Task<List<CategorySalesDto>> GetCategorySalesAsync(DateTime monthStart)
    {
        var monthStartUtc = TimeZoneInfo.ConvertTimeToUtc(monthStart, IstZone);
        var categories = await _context.Categories
            .Include(c => c.Products)
                .ThenInclude(p => p.SaleItems)
                    .ThenInclude(si => si.Sale)
            .ToListAsync();

        return categories.Select(c => new CategorySalesDto
        {
            CategoryName = c.Name,
            ProductCount = c.Products.Count,
            TotalSales = c.Products
                .SelectMany(p => p.SaleItems)
                .Where(si => si.Sale.CreatedAt >= monthStartUtc)
                .Sum(si => si.Total)
        })
        .OrderByDescending(x => x.TotalSales)
        .ToList();
    }

    private async Task<List<DailySalesTrendDto>> GetSalesTrendAsync(DateTime fromDate)
    {
        var fromDateUtc = TimeZoneInfo.ConvertTimeToUtc(fromDate, IstZone);
        var sales = await _context.Sales
            .Where(s => s.CreatedAt >= fromDateUtc)
            .ToListAsync();

        return sales
            .GroupBy(s => TimeZoneInfo.ConvertTimeFromUtc(s.CreatedAt, IstZone).Date)
            .Select(g => new DailySalesTrendDto
            {
                Date = g.Key,
                TotalSales = g.Sum(s => s.NetAmount),
                Transactions = g.Count()
            })
            .OrderBy(x => x.Date)
            .ToList();
    }
}
