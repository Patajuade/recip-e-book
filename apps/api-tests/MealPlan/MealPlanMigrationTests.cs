using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

using RecipEBook.Api.Common;
using RecipEBook.Api.Infrastructure.Persistence;

namespace RecipEBook.Api.IntegrationTests.MealPlan;

public class MealPlanMigrationTests
{
    [Fact]
    public async Task AccountsFromBeforeTheMealPlan_GetTheDefaultMoments()
    {
        DbContextOptions<AppDbContext> options =
            new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(TestDatabaseServer.NewDatabase()).Options;
        await using AppDbContext db = new(options, new CurrentUser(new HttpContextAccessor()));
        IMigrator migrator = db.GetService<IMigrator>();
        await migrator.MigrateAsync("DataProtectionKeys");
        IdentityUser user = new("someone@example.com");
        db.Users.Add(user);
        await db.SaveChangesAsync();

        await migrator.MigrateAsync();

        Assert.Equal(
            [("Matin", user.Id), ("Midi", user.Id), ("Soir", user.Id), ("Collation", user.Id)],
            (await db.MealMoments.IgnoreQueryFilters().OrderBy(m => m.Position).ToListAsync()).Select(m => (m.Name, m.OwnerId)));
    }
}
