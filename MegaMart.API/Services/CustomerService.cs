using MegaMart.API.Data;
using MegaMart.API.DTOs;
using MegaMart.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace MegaMart.API.Services;

public class CustomerService : ICustomerService
{
    private readonly AppDbContext _context;

    public CustomerService(AppDbContext context) => _context = context;

    public async Task<IEnumerable<CustomerDto>> GetAllAsync()
    {
        return await _context.Customers
            .Select(c => new CustomerDto { Id = c.Id, Name = c.Name, Phone = c.Phone })
            .ToListAsync();
    }

    public async Task<CustomerDto?> GetByIdAsync(int id)
    {
        var c = await _context.Customers.FindAsync(id);
        return c == null ? null : new CustomerDto { Id = c.Id, Name = c.Name, Phone = c.Phone };
    }

    public async Task<IEnumerable<CustomerDto>> SearchAsync(string term)
    {
        return await _context.Customers
            .Where(c => c.Name.ToLower().Contains(term.ToLower()) || c.Phone.Contains(term))
            .Select(c => new CustomerDto { Id = c.Id, Name = c.Name, Phone = c.Phone })
            .ToListAsync();
    }

    public async Task<CustomerDto> CreateAsync(CreateCustomerDto dto)
    {
        var customer = new Customer { Name = dto.Name, Phone = dto.Phone };
        _context.Customers.Add(customer);
        await _context.SaveChangesAsync();
        return new CustomerDto { Id = customer.Id, Name = customer.Name, Phone = customer.Phone };
    }

    public async Task<CustomerDto> UpdateAsync(int id, CreateCustomerDto dto)
    {
        var customer = await _context.Customers.FindAsync(id)
            ?? throw new KeyNotFoundException($"Customer {id} not found");

        customer.Name = dto.Name;
        customer.Phone = dto.Phone;
        await _context.SaveChangesAsync();
        return new CustomerDto { Id = customer.Id, Name = customer.Name, Phone = customer.Phone };
    }

    public async Task DeleteAsync(int id)
    {
        var customer = await _context.Customers.FindAsync(id)
            ?? throw new KeyNotFoundException($"Customer {id} not found");
        _context.Customers.Remove(customer);
        await _context.SaveChangesAsync();
    }
}
