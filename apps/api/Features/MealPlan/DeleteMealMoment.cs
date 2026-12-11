using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>
/// Command — DELETE /api/meal-moments/{id}: deletes a moment, returns 204 (404 if it doesn't
/// exist). Its entries stay on their day, without a moment (database SET NULL).
/// </summary>
public static class DeleteMealMoment
{
    public static async Task<Results<NoContent, NotFound>> Handle(
        Guid id,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        int deleted = await db.MealMoments.Where(m => m.Id == id).ExecuteDeleteAsync(cancellationToken);
        return deleted == 0 ? TypedResults.NotFound() : TypedResults.NoContent();
    }
}
