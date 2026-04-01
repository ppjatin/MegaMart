using MegaMart.API.Data;
using MegaMart.API.DTOs;
using MegaMart.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace MegaMart.API.Services;

public class CategoryService : ICategoryService
{
    private readonly AppDbContext _context;

    public CategoryService(AppDbContext context) => _context = context;

    public async Task<IEnumerable<CategoryDto>> GetAllAsync()
    {
        return await _context.Categories
            .Select(c => new CategoryDto { Id = c.Id, Name = c.Name })
            .ToListAsync();
    }

    public async Task<CategoryDto?> GetByIdAsync(int id)
    {
        var c = await _context.Categories.FindAsync(id);
        return c == null ? null : new CategoryDto { Id = c.Id, Name = c.Name };
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryDto dto)
    {
        var category = new Category { Name = dto.Name };
        _context.Categories.Add(category);
        await _context.SaveChangesAsync();
        return new CategoryDto { Id = category.Id, Name = category.Name };
    }

    public async Task<CategoryDto> UpdateAsync(int id, CreateCategoryDto dto)
    {
        var category = await _context.Categories.FindAsync(id)
            ?? throw new KeyNotFoundException($"Category {id} not found");

        category.Name = dto.Name;
        await _context.SaveChangesAsync();
        return new CategoryDto { Id = category.Id, Name = category.Name };
    }

    public async Task DeleteAsync(int id)
    {
        var category = await _context.Categories.FindAsync(id)
            ?? throw new KeyNotFoundException($"Category {id} not found");
        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();
    }
}
