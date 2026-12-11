using System.Net;
using System.Net.Http.Json;

using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;

using RecipEBook.Api.Features.Accounts;

namespace RecipEBook.Api.IntegrationTests.Accounts;

/// <summary>
/// The API reads forwarded headers, as in the container image. The requests have no antiforgery
/// token: the limit comes first, so an attempt below it answers 400.
/// </summary>
public class AttemptsLimitTests(RecipeBookApiFactory factory) : IClassFixture<RecipeBookApiFactory>
{
    private const int Limit = 3;

    // A new host per test, so its own counters.
    private readonly HttpClient _client = factory
        .WithWebHostBuilder(builder => builder
            .UseSetting("Accounts:AttemptsPerMinute", $"{Limit}")
            .UseSetting("ForwardedHeaders_Enabled", "true"))
        .CreateDefaultClient(new Uri("https://localhost"));

    [Theory]
    [InlineData("/api/auth/login")]
    [InlineData("/api/auth/register")]
    public async Task OverTheLimit_Returns429WithRetryAfter(string path)
    {
        await UseUpTheLimitAsync("203.0.113.1", path);

        HttpResponseMessage response = await AttemptAsync("203.0.113.1", path);

        Assert.Equal(HttpStatusCode.TooManyRequests, response.StatusCode);
        Assert.InRange(response.Headers.RetryAfter!.Delta!.Value.TotalSeconds, 1, 60);
        ProblemDetails? problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();
        Assert.Equal("Too many attempts. Wait a minute and try again.", problem!.Detail);
    }

    [Fact]
    public async Task OverTheLimit_InFrench_ReturnsAFrenchMessage()
    {
        _client.DefaultRequestHeaders.AcceptLanguage.ParseAdd("fr");
        await UseUpTheLimitAsync("203.0.113.1");

        HttpResponseMessage response = await AttemptAsync("203.0.113.1");

        ProblemDetails? problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();
        Assert.Equal("Trop de tentatives. Attends une minute et réessaie.", problem!.Detail);
    }

    [Fact]
    public async Task OverTheLimit_AnotherAddressIsNotAffected()
    {
        await UseUpTheLimitAsync("203.0.113.1");

        HttpResponseMessage response = await AttemptAsync("203.0.113.2");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task OverTheLimit_AForgedForwardedAddressDoesNotHelp()
    {
        await UseUpTheLimitAsync("203.0.113.1");

        // What the API receives when the client sends the header itself: the proxy appends to it.
        HttpResponseMessage response = await AttemptAsync("198.51.100.7, 203.0.113.1");

        Assert.Equal(HttpStatusCode.TooManyRequests, response.StatusCode);
    }

    [Fact]
    public async Task OverTheLimit_TheRestOfTheApiStillAnswers()
    {
        await UseUpTheLimitAsync("203.0.113.1");
        using HttpRequestMessage request = new(HttpMethod.Get, "/api/auth/session");
        request.Headers.Add("X-Forwarded-For", "203.0.113.1");

        HttpResponseMessage response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private async Task UseUpTheLimitAsync(string forwardedFor, string path = "/api/auth/login")
    {
        for (int attempt = 0; attempt < Limit; attempt++)
        {
            HttpResponseMessage response = await AttemptAsync(forwardedFor, path);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }
    }

    private async Task<HttpResponseMessage> AttemptAsync(string forwardedFor, string path = "/api/auth/login")
    {
        using HttpRequestMessage request = new(HttpMethod.Post, path)
        {
            Content = JsonContent.Create(new LoginInput("someone@example.com", TestAccounts.Password)),
        };
        request.Headers.Add("X-Forwarded-For", forwardedFor);
        return await _client.SendAsync(request);
    }
}
