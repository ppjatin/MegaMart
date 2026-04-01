namespace MegaMart.API.DTOs;

public class DashboardDto
{
    public SalesActivityDto SalesActivity { get; set; } = new();
    public InventorySummaryDto InventorySummary { get; set; } = new();
    public List<TopSellingProductDto> TopSellingProducts { get; set; } = new();
    public List<RecentSaleDto> RecentSales { get; set; } = new();
    public List<CategorySalesDto> CategoryWiseSales { get; set; } = new();
    public List<DailySalesTrendDto> SalesTrend { get; set; } = new();
}

public class SalesActivityDto
{
    public decimal TodaySales { get; set; }
    public int TodayTransactions { get; set; }
    public decimal TodayDiscount { get; set; }
    public decimal TodayNetSales { get; set; }
    public decimal MonthlySales { get; set; }
    public int MonthlyTransactions { get; set; }
}

public class InventorySummaryDto
{
    public int TotalProducts { get; set; }
    public int TotalCategories { get; set; }
    public int LowStockItems { get; set; }
    public int OutOfStockItems { get; set; }
    public decimal TotalStockValue { get; set; }
    public int TotalCustomers { get; set; }
    public int TotalSuppliers { get; set; }
}

public class TopSellingProductDto
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public int TotalQuantitySold { get; set; }
    public decimal TotalRevenue { get; set; }
}

public class RecentSaleDto
{
    public int Id { get; set; }
    public string? CustomerName { get; set; }
    public decimal NetAmount { get; set; }
    public int ItemCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CategorySalesDto
{
    public string CategoryName { get; set; } = string.Empty;
    public int ProductCount { get; set; }
    public decimal TotalSales { get; set; }
}

public class DailySalesTrendDto
{
    public DateTime Date { get; set; }
    public decimal TotalSales { get; set; }
    public int Transactions { get; set; }
}
