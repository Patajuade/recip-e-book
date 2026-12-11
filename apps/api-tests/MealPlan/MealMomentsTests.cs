using System.Net;
using System.Net.Http.Json;

using Microsoft.AspNetCore.Http;

using RecipEBook.Api.Features.Accounts;
using RecipEBook.Api.Features.MealPlan;

namespace RecipEBook.Api.IntegrationTests.MealPlan;

public class MealMomentsTests(RecipeBookApiFactory factory) : IClassFixture<RecipeBookApiFactory>
{
    // A new account per test.
    private readonly HttpClient _client = TestAccounts.SignedIn(factory);

    [Fact]
    public async Task NewAccount_StartsWithTheDefaultMoments()
    {
        Assert.Equal(["Morning", "Noon", "Evening", "Snack"], await NamesAsync(_client));
    }

    [Fact]
    public async Task NewAccount_InFrench_StartsWithFrenchMoments()
    {
        HttpClient client = TestAccounts.Browser(factory);
        client.DefaultRequestHeaders.AcceptLanguage.ParseAdd("fr");

        await TestAccounts.RegisterAsync(client, TestAccounts.NewEmail());

        Assert.Equal(["Matin", "Midi", "Soir", "Collation"], await NamesAsync(client));
    }

    [Fact]
    public async Task DeletedDefaultMoments_DontComeBack()
    {
        HttpClient client = TestAccounts.Browser(factory);
        string email = TestAccounts.NewEmail();
        await TestAccounts.RegisterAsync(client, email);
        foreach (ListMealMoments.MealMomentSummary moment in await TestMealPlan.MomentsAsync(client))
        {
            HttpResponseMessage deleted = await client.DeleteAsync($"/api/meal-moments/{moment.Id}");
            Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        }

        await client.PostAsync("/api/auth/logout", null);
        await client.PostAsJsonAsync("/api/auth/login", new LoginInput(email, TestAccounts.Password));

        Assert.Empty(await NamesAsync(client));
    }

    [Fact]
    public async Task Post_Moment_AddsItAtTheEnd()
    {
        HttpResponseMessage response = await _client.PostAsJsonAsync("/api/meal-moments", new MealMomentInput("  Brunch "));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal(["Morning", "Noon", "Evening", "Snack", "Brunch"], await NamesAsync(_client));
    }

    [Fact]
    public async Task Put_Moment_RenamesIt()
    {
        Guid noon = (await TestMealPlan.MomentsAsync(_client))[1].Id;

        HttpResponseMessage response = await _client.PutAsJsonAsync($"/api/meal-moments/{noon}", new MealMomentInput("Lunch"));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(["Morning", "Lunch", "Evening", "Snack"], await NamesAsync(_client));
    }

    [Fact]
    public async Task Post_BlankName_Returns400()
    {
        HttpResponseMessage response = await _client.PostAsJsonAsync("/api/meal-moments", new MealMomentInput("  "));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Put_Order_ReordersTheMoments()
    {
        List<Guid> ids = [.. (await TestMealPlan.MomentsAsync(_client)).Select(m => m.Id)];

        HttpResponseMessage response = await _client.PutAsJsonAsync(
            "/api/meal-moments/order", new MealMomentOrderInput([ids[3], ids[0], ids[1], ids[2]]));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(["Snack", "Morning", "Noon", "Evening"], await NamesAsync(_client));
    }

    [Fact]
    public async Task Put_OrderNotMatchingTheMoments_Returns400AndChangesNothing()
    {
        List<Guid> ids = [.. (await TestMealPlan.MomentsAsync(_client)).Select(m => m.Id)];
        List<Guid>[] invalid =
        [
            [],
            [ids[3], ids[0], ids[1]],
            [ids[3], ids[0], ids[1], ids[1]],
            [ids[3], ids[0], ids[1], Guid.NewGuid()],
            [ids[3], ids[0], ids[1], ids[2], ids[2]],
        ];

        foreach (List<Guid> order in invalid)
        {
            HttpResponseMessage response =
                await _client.PutAsJsonAsync("/api/meal-moments/order", new MealMomentOrderInput(order));

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            HttpValidationProblemDetails? problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>();
            Assert.Equal(["Ids"], problem!.Errors.Keys);
        }

        Assert.Equal(["Morning", "Noon", "Evening", "Snack"], await NamesAsync(_client));
    }

    [Fact]
    public async Task Put_OrderWithoutIds_Returns400()
    {
        HttpResponseMessage response = await _client.PutAsJsonAsync("/api/meal-moments/order", new { });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Delete_Moment_KeepsItsEntriesWithoutAMoment()
    {
        Guid noon = (await TestMealPlan.MomentsAsync(_client))[1].Id;
        await TestMealPlan.AddAsync(_client, new PlanEntryInput(TestMealPlan.Monday, noon, Name: "apple", Eaten: true));

        HttpResponseMessage response = await _client.DeleteAsync($"/api/meal-moments/{noon}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        ListPlanEntries.PlanEntryDetails entry = Assert.Single(await TestMealPlan.WeekAsync(_client));
        Assert.Equal(("apple", true, null), (entry.Name, entry.Eaten, entry.MomentId));
    }

    private static async Task<List<string>> NamesAsync(HttpClient client) =>
        [.. (await TestMealPlan.MomentsAsync(client)).Select(m => m.Name)];
}
