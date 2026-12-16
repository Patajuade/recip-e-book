using System.Net;
using System.Net.Http.Json;

using Microsoft.AspNetCore.Http;

using RecipEBook.Api.Features.Recipes;
using RecipEBook.Api.Features.ShoppingLists;

namespace RecipEBook.Api.IntegrationTests.ShoppingLists;

public class AddRecipesToShoppingListTests(RecipeBookApiFactory factory) : IClassFixture<RecipeBookApiFactory>
{
    private readonly HttpClient _client = TestAccounts.SignedIn(factory);

    [Fact]
    public async Task Post_Recipes_CopiesThemInOrderEachForItsServings()
    {
        // TestRecipes.Valid: 4 servings, 3 carrots, salt without quantity.
        Guid soup = await TestRecipes.CreateAsync(_client, TestRecipes.Valid("Carrot soup"));
        Guid salad = await TestRecipes.CreateAsync(
            _client,
            TestRecipes.Valid("Salad") with { Servings = null, Ingredients = [new IngredientInput("lettuce", 1)] });
        Guid listId = await TestShoppingLists.CreateAsync(_client);
        await _client.PostAsJsonAsync($"/api/shopping-lists/{listId}/items", new ShoppingListItemInput("bread"));

        HttpResponseMessage response = await PostAsync(
            listId, new AddRecipeInput(salad, Servings: 6), new AddRecipeInput(soup, Servings: 8));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(3, (await response.Content.ReadFromJsonAsync<AddRecipeToShoppingList.Response>())!.ItemsAdded);
        GetShoppingList.ShoppingListDetails list = await GetAsync(listId);
        // The salad has no servings: copied as it is.
        Assert.Equal(
            [
                ("bread", null, null, null),
                ("lettuce", 1m, null, "Salad"),
                ("carrots", 6m, "piece", "Carrot soup"),
                ("salt", null, null, "Carrot soup"),
            ],
            list.Items.Select(i => (i.Name, i.Quantity, i.Unit, i.SourceRecipe?.Title)));
        Assert.Equal([0, 1, 2, 3], list.Items.Select(i => i.Position));
    }

    [Fact]
    public async Task Post_WithAnUnknownRecipe_Returns400InTheRequestLanguage_AndAddsNothing()
    {
        Guid soup = await TestRecipes.CreateAsync(_client, TestRecipes.Valid());
        Guid listId = await TestShoppingLists.CreateAsync(_client);
        using HttpRequestMessage request = new(HttpMethod.Post, $"/api/shopping-lists/{listId}/recipes/batch")
        {
            Content = JsonContent.Create(
                new AddRecipesInput([new AddRecipeInput(soup), new AddRecipeInput(Guid.NewGuid())])),
        };
        request.Headers.AcceptLanguage.ParseAdd("fr");

        HttpResponseMessage response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        HttpValidationProblemDetails? problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>();
        Assert.Equal(["Recette inconnue."], problem!.Errors["Recipes"]);
        Assert.Empty((await GetAsync(listId)).Items);
    }

    [Fact]
    public async Task Post_NoRecipesOrTooMany_Returns400()
    {
        Guid soup = await TestRecipes.CreateAsync(_client, TestRecipes.Valid());
        Guid listId = await TestShoppingLists.CreateAsync(_client);

        HttpResponseMessage none = await PostAsync(listId);
        HttpResponseMessage tooMany = await PostAsync(
            listId, [.. Enumerable.Repeat(new AddRecipeInput(soup), AddRecipesToShoppingList.MaxRecipes + 1)]);

        Assert.Equal(HttpStatusCode.BadRequest, none.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, tooMany.StatusCode);
        Assert.Empty((await GetAsync(listId)).Items);
    }

    [Fact]
    public async Task Post_ServingsOutOfRange_Returns400()
    {
        Guid soup = await TestRecipes.CreateAsync(_client, TestRecipes.Valid());
        Guid listId = await TestShoppingLists.CreateAsync(_client);

        HttpResponseMessage response = await PostAsync(listId, new AddRecipeInput(soup, Servings: 0));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty((await GetAsync(listId)).Items);
    }

    [Fact]
    public async Task Post_UnknownList_Returns404()
    {
        Guid soup = await TestRecipes.CreateAsync(_client, TestRecipes.Valid());

        HttpResponseMessage response = await PostAsync(Guid.NewGuid(), new AddRecipeInput(soup));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private Task<HttpResponseMessage> PostAsync(Guid listId, params AddRecipeInput[] recipes) =>
        _client.PostAsJsonAsync($"/api/shopping-lists/{listId}/recipes/batch", new AddRecipesInput([.. recipes]));

    private async Task<GetShoppingList.ShoppingListDetails> GetAsync(Guid listId) =>
        (await _client.GetFromJsonAsync<GetShoppingList.ShoppingListDetails>($"/api/shopping-lists/{listId}"))!;
}
