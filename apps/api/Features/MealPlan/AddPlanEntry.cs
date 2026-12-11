using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Extensions.Localization;

using RecipEBook.Api.Common;
using RecipEBook.Api.Domain;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>Command — POST /api/plan-entries: plans a recipe or a free item, returns 201 with its id.</summary>
public static class AddPlanEntry
{
    public record Response(Guid Id);

    public static async Task<Results<Created<Response>, ValidationProblem>> Handle(
        PlanEntryInput input,
        AppDbContext db,
        CurrentUser currentUser,
        IStringLocalizer<MealPlanMessages> localizer,
        CancellationToken cancellationToken)
    {
        PlanEntry entry = new() { Name = "", CreatedAt = DateTime.UtcNow, OwnerId = currentUser.RequiredId };
        Dictionary<string, string[]> errors = await input.ApplyToAsync(entry, db, localizer, cancellationToken);
        if (errors.Count > 0)
        {
            return TypedResults.ValidationProblem(errors);
        }

        db.PlanEntries.Add(entry);
        await db.SaveChangesAsync(cancellationToken);

        // An entry has no endpoint of its own: no Location header.
        return TypedResults.Created((string?)null, new Response(entry.Id));
    }
}
