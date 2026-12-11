using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RecipEBook.Api.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class MealPlan : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "MealMoments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Position = table.Column<int>(type: "integer", nullable: false),
                    OwnerId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MealMoments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MealMoments_AspNetUsers_OwnerId",
                        column: x => x.OwnerId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PlanEntries",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    MomentId = table.Column<Guid>(type: "uuid", nullable: true),
                    RecipeId = table.Column<Guid>(type: "uuid", nullable: true),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Servings = table.Column<int>(type: "integer", nullable: true),
                    Eaten = table.Column<bool>(type: "boolean", nullable: false),
                    EatenServings = table.Column<decimal>(type: "numeric", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OwnerId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlanEntries", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlanEntries_AspNetUsers_OwnerId",
                        column: x => x.OwnerId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PlanEntries_MealMoments_MomentId",
                        column: x => x.MomentId,
                        principalTable: "MealMoments",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_PlanEntries_Recipes_RecipeId",
                        column: x => x.RecipeId,
                        principalTable: "Recipes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "IX_MealMoments_OwnerId",
                table: "MealMoments",
                column: "OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_PlanEntries_MomentId",
                table: "PlanEntries",
                column: "MomentId");

            migrationBuilder.CreateIndex(
                name: "IX_PlanEntries_OwnerId_Date",
                table: "PlanEntries",
                columns: new[] { "OwnerId", "Date" });

            migrationBuilder.CreateIndex(
                name: "IX_PlanEntries_RecipeId",
                table: "PlanEntries",
                column: "RecipeId");

            // New accounts get their default moments at sign-up (DefaultMealMoments). The accounts
            // created before this migration are all French-speaking.
            migrationBuilder.Sql(
                """
                INSERT INTO "MealMoments" ("Id", "Name", "Position", "OwnerId")
                SELECT gen_random_uuid(), m.name, m.position, u."Id"
                FROM "AspNetUsers" u
                CROSS JOIN (VALUES ('Matin', 0), ('Midi', 1), ('Soir', 2), ('Collation', 3)) AS m (name, position);
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PlanEntries");

            migrationBuilder.DropTable(
                name: "MealMoments");
        }
    }
}
