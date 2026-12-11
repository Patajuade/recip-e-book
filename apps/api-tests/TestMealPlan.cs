using System.Net;
using System.Net.Http.Json;

using RecipEBook.Api.Features.MealPlan;

namespace RecipEBook.Api.IntegrationTests;

/// <summary>Reads the moments and plans entries through the API.</summary>
internal static class TestMealPlan
{
    public static readonly DateOnly Monday = new(2026, 12, 14);

    public static async Task<List<ListMealMoments.MealMomentSummary>> MomentsAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<ListMealMoments.MealMomentSummary>>("/api/meal-moments"))!;

    public static async Task<Guid> AddAsync(HttpClient client, PlanEntryInput entry)
    {
        HttpResponseMessage response = await client.PostAsJsonAsync("/api/plan-entries", entry);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<AddPlanEntry.Response>())!.Id;
    }

    /// <summary>The entries of the week of <see cref="Monday"/>.</summary>
    public static async Task<List<ListPlanEntries.PlanEntryDetails>> WeekAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<ListPlanEntries.PlanEntryDetails>>(
            $"/api/plan-entries?from={Monday:yyyy-MM-dd}&to={Monday.AddDays(6):yyyy-MM-dd}"))!;
}
