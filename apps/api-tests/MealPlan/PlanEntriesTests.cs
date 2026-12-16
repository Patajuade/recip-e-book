using System.Net;
using System.Net.Http.Json;

using Microsoft.AspNetCore.Http;

using RecipEBook.Api.Features.MealPlan;

using PlanEntryDetails = RecipEBook.Api.Features.MealPlan.ListPlanEntries.PlanEntryDetails;

namespace RecipEBook.Api.IntegrationTests.MealPlan;

public class PlanEntriesTests(RecipeBookApiFactory factory) : IClassFixture<RecipeBookApiFactory>
{
    private static readonly DateOnly Monday = TestMealPlan.Monday;

    // A new account per test.
    private readonly HttpClient _client = TestAccounts.SignedIn(factory);

    [Fact]
    public async Task Post_RecipeAndFreeItem_ArePlannedInOrder()
    {
        Guid noon = (await TestMealPlan.MomentsAsync(_client))[1].Id;
        Guid recipeId = await TestRecipes.CreateAsync(_client, TestRecipes.Valid("Carrot soup"));

        Guid apple = await TestMealPlan.AddAsync(_client, new PlanEntryInput(Monday.AddDays(1), Name: "  apple "));
        // With a recipe, the name sent by the client is ignored.
        Guid soup = await TestMealPlan.AddAsync(
            _client, new PlanEntryInput(Monday, noon, recipeId, Name: "Something else", Servings: 2));
        Guid yogurt = await TestMealPlan.AddAsync(_client, new PlanEntryInput(Monday, noon, Name: "yogurt"));

        Assert.Equal(
            [
                new PlanEntryDetails(soup, Monday, noon, recipeId, "Carrot soup", 2, false, null, 4),
                new PlanEntryDetails(yogurt, Monday, noon, null, "yogurt", null, false, null, null),
                new PlanEntryDetails(apple, Monday.AddDays(1), null, null, "apple", null, false, null, null),
            ],
            await TestMealPlan.WeekAsync(_client));
    }

    [Fact]
    public async Task Get_ReturnsOnlyThePeriod_BothDaysIncluded()
    {
        foreach (int day in (int[])[-1, 0, 6, 7])
        {
            await TestMealPlan.AddAsync(_client, new PlanEntryInput(Monday.AddDays(day), Name: $"day {day}"));
        }

        Assert.Equal(["day 0", "day 6"], (await TestMealPlan.WeekAsync(_client)).Select(e => e.Name));
    }

    [Theory]
    [InlineData("from=2026-12-14&to=2026-12-13", HttpStatusCode.BadRequest)]
    [InlineData("from=2026-12-01&to=2026-12-31", HttpStatusCode.OK)]
    [InlineData("from=2026-12-01&to=2027-01-01", HttpStatusCode.BadRequest)]
    [InlineData("from=2026-12-14", HttpStatusCode.BadRequest)]
    [InlineData("from=yesterday&to=2026-12-14", HttpStatusCode.BadRequest)]
    public async Task Get_ChecksThePeriod(string query, HttpStatusCode expected)
    {
        Assert.Equal(expected, (await _client.GetAsync($"/api/plan-entries?{query}")).StatusCode);
    }

    [Fact]
    public async Task Put_MovesTheEntryToAnotherDayAndMoment()
    {
        List<ListMealMoments.MealMomentSummary> moments = await TestMealPlan.MomentsAsync(_client);
        Guid id = await TestMealPlan.AddAsync(_client, new PlanEntryInput(Monday, moments[1].Id, Name: "pizza"));

        HttpResponseMessage response = await _client.PutAsJsonAsync(
            $"/api/plan-entries/{id}", new PlanEntryInput(Monday.AddDays(2), moments[2].Id, Name: "pizza"));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        PlanEntryDetails entry = Assert.Single(await TestMealPlan.WeekAsync(_client));
        Assert.Equal((Monday.AddDays(2), moments[2].Id), (entry.Date, entry.MomentId));
    }

    [Fact]
    public async Task Put_Eaten_KeepsTheEatenServingsApartFromThePlannedOnes()
    {
        Guid recipeId = await TestRecipes.CreateAsync(_client, TestRecipes.Valid());
        PlanEntryInput planned = new(Monday, RecipeId: recipeId, Servings: 2);
        Guid id = await TestMealPlan.AddAsync(_client, planned);

        // Not given: what was planned.
        Assert.Equal((true, 2m), await EatenAfterAsync(id, planned with { Eaten = true }));
        Assert.Equal((true, 1.5m), await EatenAfterAsync(id, planned with { Eaten = true, EatenServings = 1.5m }));
        // Unchecked: a plan again.
        Assert.Equal((false, null), await EatenAfterAsync(id, planned with { EatenServings = 1.5m }));
    }

    [Fact]
    public async Task DeletingTheRecipe_KeepsTheEntryWithItsTitle_StillEditable()
    {
        Guid recipeId = await TestRecipes.CreateAsync(_client, TestRecipes.Valid("Carrot soup"));
        Guid id = await TestMealPlan.AddAsync(
            _client, new PlanEntryInput(Monday, RecipeId: recipeId, Servings: 2, Eaten: true, EatenServings: 1));

        await _client.DeleteAsync($"/api/recipes/{recipeId}");

        PlanEntryDetails entry = Assert.Single(await TestMealPlan.WeekAsync(_client));
        Assert.Equal(new PlanEntryDetails(id, Monday, null, null, "Carrot soup", 2, true, 1, null), entry);

        // What was read can be sent back as it is.
        HttpResponseMessage response = await _client.PutAsJsonAsync($"/api/plan-entries/{id}", entry);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(entry, Assert.Single(await TestMealPlan.WeekAsync(_client)));
    }

    [Fact]
    public async Task RenamingTheRecipe_ShowsItsNewTitle()
    {
        Guid recipeId = await TestRecipes.CreateAsync(_client, TestRecipes.Valid("Soup"));
        await TestMealPlan.AddAsync(_client, new PlanEntryInput(Monday, RecipeId: recipeId, Servings: 2));

        await _client.PutAsJsonAsync($"/api/recipes/{recipeId}", TestRecipes.Valid("Leek soup"));

        Assert.Equal("Leek soup", Assert.Single(await TestMealPlan.WeekAsync(_client)).Name);
    }

    [Fact]
    public async Task Delete_Entry_Returns204ThenItIsGone()
    {
        Guid id = await TestMealPlan.AddAsync(_client, new PlanEntryInput(Monday, Name: "apple"));

        Assert.Equal(HttpStatusCode.NoContent, (await _client.DeleteAsync($"/api/plan-entries/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await _client.DeleteAsync($"/api/plan-entries/{id}")).StatusCode);
        Assert.Empty(await TestMealPlan.WeekAsync(_client));
    }

    [Fact]
    public async Task Put_UnknownEntry_Returns404()
    {
        HttpResponseMessage response = await _client.PutAsJsonAsync(
            $"/api/plan-entries/{Guid.NewGuid()}", new PlanEntryInput(Monday, Name: "apple"));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("""{ "name": "apple" }""", "Date")]
    [InlineData("""{ "date": "1026-12-14", "name": "apple" }""", "Date")]
    [InlineData("""{ "date": "2026-12-14", "name": " " }""", "Name")]
    [InlineData("""{ "date": "2026-12-14", "recipeId": "7c9e6679-7425-40de-944b-e07fc1f90ae7" }""", "Servings")]
    [InlineData("""{ "date": "2026-12-14", "recipeId": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "servings": 2 }""", "RecipeId")]
    [InlineData("""{ "date": "2026-12-14", "name": "apple", "momentId": "7c9e6679-7425-40de-944b-e07fc1f90ae7" }""", "MomentId")]
    [InlineData("""{ "date": "2026-12-14", "name": "apple", "eaten": true, "eatenServings": 0 }""", "EatenServings")]
    public async Task Post_InvalidEntry_Returns400ByField(string json, string field)
    {
        // In French too: the decimal and date limits must not depend on the request language.
        _client.DefaultRequestHeaders.AcceptLanguage.ParseAdd("fr");

        HttpResponseMessage response = await _client.PostAsync(
            "/api/plan-entries", new StringContent(json, System.Text.Encoding.UTF8, "application/json"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        HttpValidationProblemDetails? problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>();
        Assert.Equal([field], problem!.Errors.Keys);
        Assert.Empty(await TestMealPlan.WeekAsync(_client));
    }

    private async Task<(bool Eaten, decimal? Servings)> EatenAfterAsync(Guid id, PlanEntryInput input)
    {
        HttpResponseMessage response = await _client.PutAsJsonAsync($"/api/plan-entries/{id}", input);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        PlanEntryDetails entry = Assert.Single(await TestMealPlan.WeekAsync(_client));
        Assert.Equal(2, entry.Servings);
        return (entry.Eaten, entry.EatenServings);
    }
}
