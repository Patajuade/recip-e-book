namespace RecipEBook.Api.Features.MealPlan;

public static class MealPlanEndpoints
{
    public static RouteGroupBuilder MapMealPlanEndpoints(this RouteGroupBuilder api)
    {
        RouteGroupBuilder moments = api.MapGroup("/meal-moments").WithTags("Meal plan");
        moments.MapGet("/", ListMealMoments.Handle).WithName("ListMealMoments");
        moments.MapPost("/", CreateMealMoment.Handle).WithName("CreateMealMoment").ProducesValidationProblem();
        moments.MapPut("/{id:guid}", RenameMealMoment.Handle).WithName("RenameMealMoment").ProducesValidationProblem();
        moments.MapPut("/order", ReorderMealMoments.Handle).WithName("ReorderMealMoments").ProducesValidationProblem();
        moments.MapDelete("/{id:guid}", DeleteMealMoment.Handle).WithName("DeleteMealMoment");

        RouteGroupBuilder entries = api.MapGroup("/plan-entries").WithTags("Meal plan");
        entries.MapGet("/", ListPlanEntries.Handle).WithName("ListPlanEntries").ProducesValidationProblem();
        entries.MapPost("/", AddPlanEntry.Handle).WithName("AddPlanEntry").ProducesValidationProblem();
        entries.MapPut("/{id:guid}", UpdatePlanEntry.Handle).WithName("UpdatePlanEntry").ProducesValidationProblem();
        entries.MapDelete("/{id:guid}", DeletePlanEntry.Handle).WithName("DeletePlanEntry");

        return api;
    }
}
