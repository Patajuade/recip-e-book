using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>Command — PUT /api/meal-moments/{id}: renames a moment, returns 204 (404 if it doesn't exist).</summary>
public static class RenameMealMoment
{
    public static async Task<Results<NoContent, NotFound>> Handle(
        Guid id,
        MealMomentInput input,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        string name = input.Name.Trim();
        int updated = await db.MealMoments
            .Where(m => m.Id == id)
            .ExecuteUpdateAsync(s => s.SetProperty(m => m.Name, name), cancellationToken);
        return updated == 0 ? TypedResults.NotFound() : TypedResults.NoContent();
    }
}
