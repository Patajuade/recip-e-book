using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>Query — GET /api/meal-moments: every moment of the user, in the order of the day.</summary>
public static class ListMealMoments
{
    public record MealMomentSummary(Guid Id, string Name);

    public static async Task<Ok<List<MealMomentSummary>>> Handle(AppDbContext db, CancellationToken cancellationToken) =>
        TypedResults.Ok(await db.MealMoments
            .OrderBy(m => m.Position)
            .Select(m => new MealMomentSummary(m.Id, m.Name))
            .ToListAsync(cancellationToken));
}
