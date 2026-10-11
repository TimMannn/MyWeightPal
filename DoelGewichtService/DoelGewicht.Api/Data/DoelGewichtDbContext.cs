using DoelGewicht.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DoelGewicht.Api.Data;

// Alleen de doelgewicht-tabel. De tabelnaam ("DoelGewichtModel") staat als [Table]-attribuut op de entity.
// Zolang de database gedeeld is met de hoofdapp: geen migraties uitvoeren vanuit deze service.
public class DoelGewichtDbContext : DbContext
{
    public DoelGewichtDbContext(DbContextOptions<DoelGewichtDbContext> options) : base(options) { }

    public DbSet<DoelGewichtModel> DoelGewichten { get; set; }
}
