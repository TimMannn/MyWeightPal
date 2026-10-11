using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DoelGewicht.Api.Models;

// Zelfde entity en zelfde tabel ("DoelGewichtModel") als in de DAL van de hoofdapp.
[Table("DoelGewichtModel")]
public class DoelGewichtModel
{
    [Key]
    public int id { get; set; }

    [Required]
    public double doelgewicht { get; set; }

    [Required]
    public DateTime datumToegevoegd { get; set; } = DateTime.Now.Date;

    public DateTime? datumBehaald { get; set; }

    [Required]
    public string UserId { get; set; } = null!;
}
