using System.Text.Json;
using BLL;
using Microsoft.EntityFrameworkCore;

namespace DAL.Repository;

public class GewichtData : IGewichtData
{
    private readonly AppDbContext _context;

    public GewichtData(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<GewichtDetails>> GetGewicht(string userId)
    {
        return await _context.Gewichten
            .Where(g => g.UserId == userId)
            .Select(gm => new GewichtDetails(gm.id, gm.gewicht, gm.datumToegevoegd, gm.UserId))
            .ToListAsync();
    }

    public async Task<GewichtDetails> GetGewicht(int idGewicht, string userId)
    {
        var gewicht = await _context.Gewichten
            .FirstOrDefaultAsync(gm => gm.id == idGewicht && gm.UserId == userId);

        if (gewicht == null) return null;

        return new GewichtDetails(gewicht.id, gewicht.gewicht, gewicht.datumToegevoegd, gewicht.UserId);
    }

    public async Task SetGewicht(double gewicht, string userId)
    {
        var gewichtModel = new DAL.Models.GewichtModel
        {
            gewicht = gewicht,
            datumToegevoegd = DateTime.Now.Date,
            UserId = userId
        };
        _context.Gewichten.Add(gewichtModel);
        await _context.SaveChangesAsync();
    }

    public async Task EditGewicht(int idGewicht, double gewicht, string userId)
    {
        var gewichtModel = await _context.Gewichten
            .FirstOrDefaultAsync(gm => gm.id == idGewicht && gm.UserId == userId);

        if (gewichtModel != null)
        {
            gewichtModel.gewicht = gewicht;
            _context.Gewichten.Update(gewichtModel);
            await _context.SaveChangesAsync();
        }
    }

    public async Task DeleteGewicht(int idGewicht, string userId)
    {
        var gewichtModel = await _context.Gewichten
            .FirstOrDefaultAsync(gm => gm.id == idGewicht && gm.UserId == userId);

        if (gewichtModel != null)
        {
            _context.Gewichten.Remove(gewichtModel);
            await _context.SaveChangesAsync();
        }
    }
}