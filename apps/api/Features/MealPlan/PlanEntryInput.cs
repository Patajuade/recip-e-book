using System.ComponentModel.DataAnnotations;

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Localization;

using RecipEBook.Api.Domain;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>
/// Write model of an entry, to add or replace it: a recipe with its servings, or the name of a
/// free item. With a recipe, the name is the recipe's title, whatever the client sends.
/// </summary>
/// <param name="Date">The range refuses typing mistakes, and a missing date (0001-01-01).</param>
/// <param name="EatenServings">The planned servings when missing; ignored until eaten.</param>
public record PlanEntryInput(
    [Range(typeof(DateOnly), "2000-01-01", "2100-12-31", ParseLimitsInInvariantCulture = true, ConvertValueInInvariantCulture = true)]
    DateOnly Date,
    Guid? MomentId = null,
    Guid? RecipeId = null,
    [StringLength(200)] string? Name = null,
    [Range(1, 100)] int? Servings = null,
    bool Eaten = false,
    [Range(0.1d, 100d)] decimal? EatenServings = null) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        IStringLocalizer<MealPlanMessages> localizer =
            validationContext.GetRequiredService<IStringLocalizer<MealPlanMessages>>();
        if (RecipeId is null && string.IsNullOrWhiteSpace(Name))
        {
            yield return new ValidationResult(localizer["Choose a recipe or name a free item."], [nameof(Name)]);
        }

        if (RecipeId is not null && Servings is null)
        {
            yield return new ValidationResult(localizer["The servings are required for a recipe."], [nameof(Servings)]);
        }
    }

    /// <summary>
    /// Copies the input into the entry. The recipe and the moment are looked up among the
    /// user's own: anyone else's gets the same error as one that doesn't exist.
    /// </summary>
    internal async Task<Dictionary<string, string[]>> ApplyToAsync(
        PlanEntry entry,
        AppDbContext db,
        IStringLocalizer<MealPlanMessages> localizer,
        CancellationToken cancellationToken)
    {
        Dictionary<string, string[]> errors = [];

        string? name = Name?.Trim();
        if (RecipeId is not null)
        {
            name = await db.Recipes
                .Where(r => r.Id == RecipeId)
                .Select(r => r.Title)
                .SingleOrDefaultAsync(cancellationToken);
            if (name is null)
            {
                errors[nameof(RecipeId)] = [localizer["Unknown recipe."]];
            }
        }

        if (MomentId is not null && !await db.MealMoments.AnyAsync(m => m.Id == MomentId, cancellationToken))
        {
            errors[nameof(MomentId)] = [localizer["Unknown moment."]];
        }

        if (errors.Count == 0)
        {
            entry.Date = Date;
            entry.MomentId = MomentId;
            entry.RecipeId = RecipeId;
            entry.Name = name!;
            entry.Servings = Servings;
            entry.Eaten = Eaten;
            entry.EatenServings = Eaten ? EatenServings ?? Servings : null;
        }

        return errors;
    }
}
