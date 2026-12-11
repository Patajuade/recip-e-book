using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RecipEBook.Api.Domain;

namespace RecipEBook.Api.Infrastructure.Persistence.Configurations;

public sealed class MealMomentConfiguration : IEntityTypeConfiguration<MealMoment>
{
    public void Configure(EntityTypeBuilder<MealMoment> builder)
    {
        builder.HasOne<IdentityUser>().WithMany().HasForeignKey(m => m.OwnerId).OnDelete(DeleteBehavior.Cascade);
    }
}
