namespace RecipEBook.Api.Domain;

/// <summary>A moment of the day to plan meals for (« Midi », « Goûter »…), named by the user.</summary>
public class MealMoment
{
    public Guid Id { get; set; }
    public required string Name { get; set; }

    /// <summary>Place in the day, from 0.</summary>
    public int Position { get; set; }

    public required string OwnerId { get; set; }
}
