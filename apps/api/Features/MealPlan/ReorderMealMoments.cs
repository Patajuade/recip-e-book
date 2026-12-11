using System.ComponentModel.DataAnnotations;

using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Localization;

using RecipEBook.Api.Domain;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>Body of PUT /api/meal-moments/order: every moment of the user, in the new order.</summary>
public record MealMomentOrderInput([Required] List<Guid> Ids);

/// <summary>
/// Command — PUT /api/meal-moments/order: reorders the moments, returns 204. 400 unless the ids
/// are exactly the user's moments: another device may have added or deleted one meanwhile.
/// </summary>
public static class ReorderMealMoments
{
    public static async Task<Results<NoContent, ValidationProblem>> Handle(
        MealMomentOrderInput input,
        AppDbContext db,
        IStringLocalizer<MealPlanMessages> localizer,
        CancellationToken cancellationToken)
    {
        List<MealMoment> moments = await db.MealMoments.ToListAsync(cancellationToken);
        if (!moments.Select(m => m.Id).Order().SequenceEqual(input.Ids.Order()))
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                [nameof(MealMomentOrderInput.Ids)] = [localizer["The order must contain each of your moments once."]],
            });
        }

        foreach (MealMoment moment in moments)
        {
            moment.Position = input.Ids.IndexOf(moment.Id);
        }

        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }
}
