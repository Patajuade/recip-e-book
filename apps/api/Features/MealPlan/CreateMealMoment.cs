using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

using RecipEBook.Api.Common;
using RecipEBook.Api.Domain;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>Command — POST /api/meal-moments: adds a moment at the end of the day, returns 201 with its id.</summary>
public static class CreateMealMoment
{
    public record Response(Guid Id);

    public static async Task<Created<Response>> Handle(
        MealMomentInput input,
        AppDbContext db,
        CurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        int? last = await db.MealMoments.MaxAsync(m => (int?)m.Position, cancellationToken);
        MealMoment moment = new()
        {
            Name = input.Name.Trim(),
            Position = (last ?? -1) + 1,
            OwnerId = currentUser.RequiredId,
        };
        db.MealMoments.Add(moment);
        await db.SaveChangesAsync(cancellationToken);

        // A moment has no endpoint of its own: no Location header.
        return TypedResults.Created((string?)null, new Response(moment.Id));
    }
}
