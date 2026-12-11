using System.Globalization;
using System.Threading.RateLimiting;

using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Localization;

namespace RecipEBook.Api.Features.Accounts;

/// <summary>
/// Limits the sign-in and sign-up attempts of one client IP address, whichever account they
/// target: Identity's lockout only protects one account at a time. Counted in memory, so by each
/// instance of the API separately.
/// </summary>
public static class AttemptsLimit
{
    public const string Policy = "account-attempts";

    private const int DefaultAttemptsPerMinute = 10;

    public static IServiceCollection AddAttemptsLimit(this IServiceCollection services) =>
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = RejectAsync;

            // Behind a proxy, RemoteIpAddress is the last X-Forwarded-For entry, the one the proxy
            // adds: the entries a client sends itself come before it and are ignored.
            options.AddPolicy(Policy, http => RateLimitPartition.GetFixedWindowLimiter(
                http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = http.RequestServices.GetRequiredService<IConfiguration>()
                        .GetValue("Accounts:AttemptsPerMinute", DefaultAttemptsPerMinute),
                    Window = TimeSpan.FromMinutes(1),
                }));
        });

    private static async ValueTask RejectAsync(OnRejectedContext context, CancellationToken cancellationToken)
    {
        HttpContext http = context.HttpContext;
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out TimeSpan retryAfter))
        {
            http.Response.Headers.RetryAfter =
                ((long)Math.Ceiling(retryAfter.TotalSeconds)).ToString(NumberFormatInfo.InvariantInfo);
        }

        IStringLocalizer<AccountMessages> localizer =
            http.RequestServices.GetRequiredService<IStringLocalizer<AccountMessages>>();
        await TypedResults.Problem(
            statusCode: StatusCodes.Status429TooManyRequests,
            detail: localizer["Too many attempts. Wait a minute and try again."]).ExecuteAsync(http);
    }
}
