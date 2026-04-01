using MegaMart.API.Data;
using MegaMart.API.DTOs;
using MegaMart.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace MegaMart.API.Services;

public class ProductService : IProductService
{
    private readonly AppDbContext _context;

    public ProductService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<ProductDto>> GetAllAsync()
    {
        return await _context.Products
            .Include(p => p.Category)
            .Select(p => MapToDto(p))
            .ToListAsync();
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var product = await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == id);
        return product == null ? null : MapToDto(product);
    }

    public async Task<ProductDto?> GetByBarcodeAsync(string barcode)
    {
        var product = await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Barcode == barcode);
        return product == null ? null : MapToDto(product);
    }

    public async Task<IEnumerable<ProductDto>> SearchAsync(string term)
    {
        return await _context.Products
            .Include(p => p.Category)
            .Where(p => p.Name.ToLower().Contains(term.ToLower()) ||
                        p.Barcode.Contains(term))
            .Select(p => MapToDto(p))
            .ToListAsync();
    }

    public async Task<ProductDto> CreateAsync(CreateProductDto dto)
    {
        var product = new Product
        {
            Name = dto.Name,
            Barcode = dto.Barcode,
            Price = dto.Price,
            Stock = dto.Stock,
            CategoryId = dto.CategoryId
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        await _context.Entry(product).Reference(p => p.Category).LoadAsync();
        return MapToDto(product);
    }

    public async Task<ProductDto> UpdateAsync(int id, UpdateProductDto dto)
    {
        var product = await _context.Products.FindAsync(id)
            ?? throw new KeyNotFoundException($"Product {id} not found");

        product.Name = dto.Name;
        product.Barcode = dto.Barcode;
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.CategoryId = dto.CategoryId;

        await _context.SaveChangesAsync();
        await _context.Entry(product).Reference(p => p.Category).LoadAsync();
        return MapToDto(product);
    }

    public async Task DeleteAsync(int id)
    {
        var product = await _context.Products.FindAsync(id)
            ?? throw new KeyNotFoundException($"Product {id} not found");
        _context.Products.Remove(product);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<InventoryReportDto>> GetInventoryReportAsync(int lowStockThreshold = 10)
    {
        return await _context.Products
            .Include(p => p.Category)
            .Select(p => new InventoryReportDto
            {
                ProductId = p.Id,
                ProductName = p.Name,
                Barcode = p.Barcode,
                CategoryName = p.Category.Name,
                Stock = p.Stock,
                Price = p.Price,
                StockValue = p.Stock * p.Price,
                IsLowStock = p.Stock <= lowStockThreshold
            })
            .OrderBy(p => p.Stock)
            .ToListAsync();
    }

    private static ProductDto MapToDto(Product p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        Barcode = p.Barcode,
        Price = p.Price,
        Stock = p.Stock,
        CategoryId = p.CategoryId,
        CategoryName = p.Category?.Name ?? ""
    };
}
