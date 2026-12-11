using System.ComponentModel.DataAnnotations;

namespace RecipEBook.Api.Features.MealPlan;

/// <summary>Write model to create or rename a moment.</summary>
public record MealMomentInput([Required, StringLength(50)] string Name);
