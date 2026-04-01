using MegaMart.API.Data;
using MegaMart.API.DTOs;
using MegaMart.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace MegaMart.API.Services;

public class SupplierService : ISupplierService
{
    private readonly AppDbContext _context;

    public SupplierService(AppDbContext context) => _context = context;

    public async Task<IEnumerable<SupplierDto>> GetAllAsync()
    {
        return await _context.Suppliers
            .Select(s => new SupplierDto { Id = s.Id, Name = s.Name, Phone = s.Phone, Address = s.Address })
            .ToListAsync();
    }

    public async Task<SupplierDto?> GetByIdAsync(int id)
    {
        var s = await _context.Suppliers.FindAsync(id);
        return s == null ? null : new SupplierDto { Id = s.Id, Name = s.Name, Phone = s.Phone, Address = s.Address };
    }

    public async Task<SupplierDto> CreateAsync(CreateSupplierDto dto)
    {
        var supplier = new Supplier { Name = dto.Name, Phone = dto.Phone, Address = dto.Address };
        _context.Suppliers.Add(supplier);
        await _context.SaveChangesAsync();
        return new SupplierDto { Id = supplier.Id, Name = supplier.Name, Phone = supplier.Phone, Address = supplier.Address };
    }

    public async Task<SupplierDto> UpdateAsync(int id, CreateSupplierDto dto)
    {
        var supplier = await _context.Suppliers.FindAsync(id)
            ?? throw new KeyNotFoundException($"Supplier {id} not found");

        supplier.Name = dto.Name;
        supplier.Phone = dto.Phone;
        supplier.Address = dto.Address;
        await _context.SaveChangesAsync();
        return new SupplierDto { Id = supplier.Id, Name = supplier.Name, Phone = supplier.Phone, Address = supplier.Address };
    }

    public async Task DeleteAsync(int id)
    {
        var supplier = await _context.Suppliers.FindAsync(id)
            ?? throw new KeyNotFoundException($"Supplier {id} not found");
        _context.Suppliers.Remove(supplier);
        await _context.SaveChangesAsync();
    }
}
