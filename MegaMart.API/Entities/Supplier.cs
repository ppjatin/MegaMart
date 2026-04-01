using System.ComponentModel.DataAnnotations;

namespace MegaMart.API.Entities;

public class Supplier
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(300)]
    public string Address { get; set; } = string.Empty;

    public ICollection<Purchase> Purchases { get; set; } = new List<Purchase>();
}
