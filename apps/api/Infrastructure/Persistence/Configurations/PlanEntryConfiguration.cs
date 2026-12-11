using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RecipEBook.Api.Domain;

namespace RecipEBook.Api.Infrastructure.Persistence.Configurations;

public sealed class PlanEntryConfiguration : IEntityTypeConfiguration<PlanEntry>
{
    public void Configure(EntityTypeBuilder<PlanEntry> builder)
    {
        builder.HasOne<IdentityUser>().WithMany().HasForeignKey(e => e.OwnerId).OnDelete(DeleteBehavior.Cascade);

        // Recipes and moments are deleted with ExecuteDeleteAsync: the database nulls the links.
        builder.HasOne(e => e.Recipe).WithMany().HasForeignKey(e => e.RecipeId).OnDelete(DeleteBehavior.SetNull);
        builder.HasOne(e => e.Moment).WithMany().HasForeignKey(e => e.MomentId).OnDelete(DeleteBehavior.SetNull);

        // Matches the plan's query: one owner, a few days.
        builder.HasIndex(e => new { e.OwnerId, e.Date });
    }
}
