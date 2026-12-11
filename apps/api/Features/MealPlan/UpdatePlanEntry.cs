using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Localization;

using RecipEBook.Api.Domain;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>
/// Command — PUT /api/plan-entries/{id}: replaces an entry, returns 204 (404 if it doesn't
/// exist). Moving it to another day or moment and checking it as eaten go through here too.
/// </summary>
public static class UpdatePlanEntry
{
    public static async Task<Results<NoContent, NotFound, ValidationProblem>> Handle(
        Guid id,
        PlanEntryInput input,
        AppDbContext db,
        IStringLocalizer<MealPlanMessages> localizer,
        CancellationToken cancellationToken)
    {
        PlanEntry? entry = await db.PlanEntries.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
        if (entry is null)
        {
            return TypedResults.NotFound();
        }

        Dictionary<string, string[]> errors = await input.ApplyToAsync(entry, db, localizer, cancellationToken);
        if (errors.Count > 0)
        {
            return TypedResults.ValidationProblem(errors);
        }

        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }
}
