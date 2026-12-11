using Microsoft.Extensions.Localization;

using RecipEBook.Api.Domain;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>
/// The moments a new account starts with, in the language of the sign-up. They are ordinary
/// moments afterwards: renamed, reordered or deleted freely, and never created again.
/// </summary>
public static class DefaultMealMoments
{
    private static readonly string[] Names = ["Morning", "Noon", "Evening", "Snack"];

    public static async Task CreateAsync(
        AppDbContext db,
        string userId,
        IStringLocalizer<MealPlanMessages> localizer,
        CancellationToken cancellationToken)
    {
        db.MealMoments.AddRange(Names.Select((name, position) => new MealMoment
        {
            Name = localizer[name],
            Position = position,
            OwnerId = userId,
        }));
        await db.SaveChangesAsync(cancellationToken);
    }
}
