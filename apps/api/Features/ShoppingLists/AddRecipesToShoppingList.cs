using System.ComponentModel.DataAnnotations;

using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Localization;

using RecipEBook.Api.Domain;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.ShoppingLists;

/// <summary>Body of POST /api/shopping-lists/{id}/recipes/batch: the recipes, in the order to copy them.</summary>
public record AddRecipesInput([Required, Length(1, AddRecipesToShoppingList.MaxRecipes)] List<AddRecipeInput> Recipes);

/// <summary>
/// Command — POST /api/shopping-lists/{id}/recipes/batch: what POST …/recipes does, for
/// several recipes at once (the week's meals), all or nothing: a failure never leaves half of
/// them in the list, so trying again doesn't copy the other half twice. 404 if the list
/// doesn't exist, 400 if one of the recipes doesn't.
/// </summary>
public static class AddRecipesToShoppingList
{
    public const int MaxRecipes = 100;

    public static async Task<Results<Ok<AddRecipeToShoppingList.Response>, NotFound, ValidationProblem>> Handle(
        Guid id,
        AddRecipesInput input,
        AppDbContext db,
        IStringLocalizer<AddRecipeInput> localizer,
        CancellationToken cancellationToken)
    {
        ShoppingList? list = await db.ShoppingLists.FirstOrDefaultAsync(l => l.Id == id, cancellationToken);
        if (list is null)
        {
            return TypedResults.NotFound();
        }

        int? added = await AddRecipeToShoppingList.CopyIngredientsAsync(db, list, input.Recipes, cancellationToken);
        if (added is null)
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                [nameof(AddRecipesInput.Recipes)] = [localizer["Unknown recipe."]],
            });
        }

        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.Ok(new AddRecipeToShoppingList.Response(added.Value));
    }
}
