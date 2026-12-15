using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Localization;

using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>
/// Query — GET /api/plan-entries?from=&amp;to=: the entries of a period, both days included
/// (a week for the planner). The client picks the days: the first day of a week depends on the
/// country.
/// </summary>
public static class ListPlanEntries
{
    // Not paged, so the period is capped.
    public const int MaxDays = 31;

    /// <param name="Name">The recipe's current title, or the title it had when planned once it is deleted.</param>
    /// <param name="RecipeServings">The recipe's own servings (the default when shopping for it); null without a recipe.</param>
    public record PlanEntryDetails(
        Guid Id,
        DateOnly Date,
        Guid? MomentId,
        Guid? RecipeId,
        string Name,
        int? Servings,
        bool Eaten,
        decimal? EatenServings,
        int? RecipeServings);

    public static async Task<Results<Ok<List<PlanEntryDetails>>, ValidationProblem>> Handle(
        DateOnly from,
        DateOnly to,
        AppDbContext db,
        IStringLocalizer<MealPlanMessages> localizer,
        CancellationToken cancellationToken)
    {
        if (to < from || to.DayNumber - from.DayNumber >= MaxDays)
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                ["to"] = [localizer["The period must be between 1 and {0} days.", MaxDays]],
            });
        }

        return TypedResults.Ok(await db.PlanEntries
            .Where(e => e.Date >= from && e.Date <= to)
            .OrderBy(e => e.Date)
            .ThenBy(e => e.CreatedAt)
            .Select(e => new PlanEntryDetails(
                e.Id,
                e.Date,
                e.MomentId,
                e.RecipeId,
                e.Recipe == null ? e.Name : e.Recipe.Title,
                e.Servings,
                e.Eaten,
                e.EatenServings,
                e.Recipe == null ? null : e.Recipe.Servings))
            .ToListAsync(cancellationToken));
    }
}
