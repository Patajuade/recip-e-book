namespace RecipEBook.Api.Domain;

/// <summary>
/// One thing planned on a day: a recipe, or a free item (« pomme »). It stays a plan until it
/// is checked as eaten. Deleting its recipe or its moment keeps it: it is also the history of
/// what was eaten.
/// </summary>
public class PlanEntry
{
    public Guid Id { get; set; }

    /// <summary>A calendar day, without time zone: Monday's lunch is Monday's everywhere.</summary>
    public DateOnly Date { get; set; }

    /// <summary>Null when planned for no moment in particular, or once that moment is deleted.</summary>
    public Guid? MomentId { get; set; }
    public MealMoment? Moment { get; set; }

    /// <summary>Null for a free item, or once that recipe is deleted.</summary>
    public Guid? RecipeId { get; set; }
    public Recipe? Recipe { get; set; }

    /// <summary>The free item, or the recipe's title when it was planned, kept in case it is deleted.</summary>
    public required string Name { get; set; }

    /// <summary>Planned servings; optional for a free item.</summary>
    public int? Servings { get; set; }

    public bool Eaten { get; set; }

    /// <summary>Servings really eaten, half ones included; null until eaten.</summary>
    public decimal? EatenServings { get; set; }

    public DateTime CreatedAt { get; set; }

    public required string OwnerId { get; set; }
}
