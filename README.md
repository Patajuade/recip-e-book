<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/title-on-dark.png">
    <img src="docs/brand/title-on-light.png" alt="Recip-e-book" width="420">
  </picture>
</h1>

<p align="center">A little project for me to remember my prodigious cooking experiments, and recipes I liked.</p>

<p align="center"><a href="https://recip-e-book.purpledesert-21afd489.francecentral.azurecontainerapps.io"><strong>Open the app</strong></a> · accounts on request</p>

> **This README is the project's source of truth**: pitch, technical choices, architecture, roadmap and progress.
> Any agent (human or Claude) picking up the project starts by reading this file, then the [Progress](#7-progress--log) section.

---

## Table of contents

1. [Pitch](#1-pitch)
   - [Screenshots](#screenshots)
2. [Learning goals](#2-learning-goals)
3. [Tech stack & choices](#3-tech-stack--choices)
4. [Architecture](#4-architecture)
   - [From the code to production](#from-the-code-to-production)
   - [Inside the app](#inside-the-app)
5. [Data model & API](#5-data-model--api)
6. [Roadmap (phases)](#6-roadmap-phases)
7. [Progress & log](#7-progress--log)
8. [Agent instructions](#8-agent-instructions)
9. [React → Angular cheat sheet](#9-react--angular-cheat-sheet)
10. [Useful commands](#10-useful-commands)

---

## 1. Pitch

A web app to **write down and browse my recipes**, like a personal cookbook.

> _"I made a great soup tonight, a bit improvised. I'd like to write it down somewhere and be able to browse my cookbook."_

**Try it:** the app is online at https://recip-e-book.purpledesert-21afd489.francecentral.azurecontainerapps.io. Sign-up is closed: to get an account, contact me through [my GitHub profile](https://github.com/Patajuade). The first visit after a quiet while can take a few seconds: the app sleeps when nobody uses it.

### Screenshots

Built with **Angular 22** (signals, Signal Forms, Angular CDK, Tailwind CSS v4) and **ASP.NET Core 10** (Minimal APIs, EF Core, PostgreSQL), in an Nx monorepo. The app is bilingual (English / French), offers 8 dark themes, and installs as a PWA. Screenshots come from a demo database with English sample recipes.

|                                                                                                                                |                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/list.webp" alt="Recipe list with tags colored by category" width="480">                             | <img src="docs/screenshots/detail.webp" alt="Recipe page with ingredients, steps and notes" width="480">                                                                                                                                                                                                                         |
| **Recipe list**: search by title, filter by tag; tags are colored by category.                                                 | **Recipe page**: servings, times, ingredients, steps, notes; cook, edit, or delete after a confirmation.                                                                                                                                                                                                                         |
| <img src="docs/screenshots/cooking-mode.webp" alt="Cooking mode with a running timer and checked ingredients" width="480">     | <img src="docs/screenshots/form.webp" alt="Recipe form with detected timers and the tag picker" width="480">                                                                                                                                                                                                                     |
| **Cooking mode**: one step at a time, timers started from the durations in the text, ingredients to check off, screen kept on. | **Recipe form**: timers detected while typing, tags from a fixed catalog grouped by category, client and server validation.                                                                                                                                                                                                      |
| <img src="docs/screenshots/themes.webp" alt="Theme menu with 8 backgrounds and 4 accents" width="480">                         | <img src="docs/screenshots/phone-list.webp" alt="Recipe list on a phone" width="155"> <img src="docs/screenshots/phone-detail.webp" alt="Recipe page on a phone" width="155"> <img src="docs/screenshots/phone-cooking-mode.webp" alt="Cooking mode on a phone" width="155">                                                     |
| **Themes**: 8 backgrounds × 4 accents, picked by the user, remembered, applied before the first paint.                         | **On a phone**: the same app in the Bistro, Midnight blue and Terroir themes.                                                                                                                                                                                                                                                    |
| <img src="docs/screenshots/add-to-list.webp" alt="Dialog adding a recipe's ingredients to a shopping list" width="480">        | <img src="docs/screenshots/phone-shopping-lists.webp" alt="Shopping lists on a phone" width="155"> <img src="docs/screenshots/phone-shopping-list.webp" alt="A shopping list on a phone, items to buy" width="155"> <img src="docs/screenshots/phone-shopping-cart.webp" alt="Checked items in the cart on a phone" width="155"> |
| **Add to a shopping list**: a recipe's ingredients go to an existing or a new list, scaled to the servings.                    | **Shopping lists**: made for the store, big rows to check off, items from recipes or added by hand; installable and readable offline (PWA).                                                                                                                                                                                      |

**MVP (what we must have at the end):**

- Create a recipe (title, description, ingredients, steps, times, servings, notes, tags).
- List my recipes, search by title or tag.
- View a recipe's details.
- Edit / delete a recipe.
- **Multilingual English / French** UI, with on-the-fly language switching.

**Out of MVP (bonus, see phase 10)**: multi-user authentication, photos, favorites, serving scaling, import from URL, offline PWA, deployment.

**Long-term vision** (not planned yet, we stick to recipes for now):

- **Multiple users**: each user has their own recipes and shopping lists; tags are a shared catalog. Done in #53 (#197, #198, #199).
- **PostgreSQL** instead of SQLite, chosen after comparing it with MongoDB, with the existing data migrated: done in [#91](https://github.com/Patajuade/recip-e-book/issues/91).
- **A personal companion app**: recip-e-book becomes one module of a bigger app grouping several areas of life (budget, home improvement ideas…), with shared accounts: [#92](https://github.com/Patajuade/recip-e-book/issues/92).

---

## 2. Learning goals

The developer comes from **React** (modern apps, Expo, Nx monorepos, Tailwind, TanStack Query) and wants to **learn modern Angular** through this project. She has light **ASP.NET** basics and some **Entity Framework** experience.

Therefore:

- **Frontend**: learn today's Angular (standalone, signals, new control flow, zoneless), not 2018 Angular (NgModules, RxJS everywhere, `*ngIf`).
- **Backend**: a clean, modern .NET API (Minimal APIs, EF Core, OpenAPI), without over-engineering.
- **Reuse familiar tools** (Nx, Tailwind) to focus the learning effort on Angular and .NET; **prefer Angular's official tools** when they cover the need (data fetching; i18n went back to Transloco, see decisions).
- Understand **the why** behind each choice, with React analogies where helpful.

---

## 3. Tech stack & choices

### Monorepo

| Topic      | Choice                                                | Why                                                                                                                                                   |
| ---------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tool       | **Nx** (≥ 22)                                         | Already familiar. Handles Angular **and** .NET in the same project graph                                                                              |
| Angular    | Official **`@nx/angular`** plugin                     | Nx generators for Angular apps and libs                                                                                                               |
| .NET       | Official **`@nx/dotnet`** plugin (Nx 22+)             | Detects `.csproj` files, infers MSBuild tasks (build, test…), with caching and `affected`. Replaces the deprecated community plugin `@nx-dotnet/core` |
| Boundaries | Nx tags + ESLint rule `@nx/enforce-module-boundaries` | Prevents e.g. a `ui` lib from importing a `data-access` lib                                                                                           |

### Frontend

| Topic                  | Choice                                                                                                                                                                                                                                                                                      | Why                                                                                                                                                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework              | **Angular** (latest stable, ≥ 21)                                                                                                                                                                                                                                                           |                                                                                                                                                                                                                                                       |
| Components             | **Standalone** only (no NgModule)                                                                                                                                                                                                                                                           | Current standard                                                                                                                                                                                                                                      |
| Reactivity             | **Signals** (`signal`, `computed`, `effect`, `input()`, `output()`, `model()`)                                                                                                                                                                                                              | Angular's future, close to the hooks mental model                                                                                                                                                                                                     |
| Change detection       | **Zoneless**                                                                                                                                                                                                                                                                                | Default for new recent Angular apps                                                                                                                                                                                                                   |
| Templates              | **Control flow** `@if` / `@for` / `@switch`, `@defer`                                                                                                                                                                                                                                       | Replaces `*ngIf` / `*ngFor`                                                                                                                                                                                                                           |
| Injection              | **`inject()`** function                                                                                                                                                                                                                                                                     | No more bloated constructors                                                                                                                                                                                                                          |
| Server data            | **Angular resources**: `httpResource()` for reads (signals: `value()`, `isLoading()`, `error()`, `reload()`), `HttpClient` for writes                                                                                                                                                       | Official and stable since Angular 22 ([httpResource](https://angular.dev/guide/http/http-resource)). No shared cache: after a write, the affected resources are reloaded. Developer's choice over TanStack Query (Angular adapter still experimental) |
| Forms                  | **Signal Forms** (`@angular/forms/signals`, stable since Angular 22): model signal + `form()`, schema rules (`required`, `maxLength`, `applyEach`…), `[formField]` bindings, `[formRoot]` + `submit()`                                                                                      | Fits an app built on signals; the docs recommend it for new apps. Replaced the planned Reactive Forms (#37)                                                                                                                                           |
| Global state           | Services + signals. Server state lives in resources                                                                                                                                                                                                                                         | No store needed yet; revisit when the app grows (#92)                                                                                                                                                                                                 |
| Styling                | **Tailwind CSS v4**                                                                                                                                                                                                                                                                         | Already familiar                                                                                                                                                                                                                                      |
| Headless components    | **Angular CDK** (dialog, overlay, drag & drop, a11y). Angular Aria to evaluate if available                                                                                                                                                                                                 | Behavior and accessibility provided, 100% Tailwind styling                                                                                                                                                                                            |
| i18n                   | **Transloco v8** (`@jsverse/transloco`, [v8 docs](https://jsverse.gitbook.io/transloco/docs/docs-v8/)): `en.json` / `fr.json` in `apps/web/public/i18n/`, `*transloco="let t"` in templates, runtime language switching, language remembered (`@jsverse/transloco-persist-lang`)            | One app for both languages, switching without reload. Replaced Angular's build-time i18n (#105)                                                                                                                                                       |
| Date/number formatting | **Transloco Locale** (`@jsverse/transloco-locale`, [docs](https://jsverse.gitbook.io/transloco/docs/docs-v8/plugins-and-extensions/locale-l10n)): `translocoDate` / `translocoDecimal` pipes following the active language (`en` → `en-US`, `fr` → `fr-FR`), based on the native `Intl` API | "18 octobre 2026" vs "October 18, 2026", "1,5" vs "1.5"                                                                                                                                                                                               |
| Tests                  | **Vitest** + optionally Angular Testing Library                                                                                                                                                                                                                                             | Familiar coming from React                                                                                                                                                                                                                            |
| Quality                | ESLint (Nx config + `angular-eslint`) + Prettier                                                                                                                                                                                                                                            |                                                                                                                                                                                                                                                       |
| Style guide            | Recent naming conventions (`recipe-list.ts` instead of `recipe-list.component.ts`)                                                                                                                                                                                                          | Current official style guide                                                                                                                                                                                                                          |

### Backend

| Topic        | Choice                                                                                                                                                                                       | Why                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Runtime      | **.NET 10 (LTS)**                                                                                                                                                                            | Current LTS                                                                   |
| API          | **ASP.NET Core Minimal APIs** organized by feature (`MapGroup`, `TypedResults`)                                                                                                              | Modern, low ceremony, close to Express/Fastify                                |
| Organization | **Vertical slices** (one folder per feature) in a single API project                                                                                                                         | No 4-project Clean Architecture: overkill for this scope                      |
| ORM          | **Entity Framework Core 10**                                                                                                                                                                 | Already somewhat familiar                                                     |
| Database     | **PostgreSQL 18** ([Npgsql](https://www.npgsql.org/efcore/) EF Core provider), in Docker locally (`compose.yaml`)                                                                            | Every EF Core feature the API uses works on it (#91). SQLite until 2026-11-08 |
| Validation   | Built-in Minimal API validation (`AddValidation()` + DataAnnotations). FluentValidation if complex rules are needed                                                                          | Native since .NET 10                                                          |
| Errors       | **ProblemDetails** (RFC 9457) via `AddProblemDetails()`                                                                                                                                      | Standard error format, easy to consume on the frontend                        |
| i18n         | Recipe **content** isn't translated (it's what the user writes). The frontend sends `Accept-Language`. The backend localizes its error messages (`RequestLocalization` + `.resx`) in phase 8 | UI strings are translated on the frontend                                     |
| Docs         | Native **OpenAPI** (`Microsoft.AspNetCore.OpenApi`) + **Scalar** as UI                                                                                                                       | Swashbuckle is no longer the default                                          |
| Tests        | **xUnit** + `WebApplicationFactory` (integration tests), on PostgreSQL started by **Testcontainers**                                                                                         | Tests the API end to end, on the production database engine                   |

### Frontend ↔ backend glue

- In dev, the **Angular dev server proxy** forwards `/api/**` to the .NET API (`apps/web/src/proxy.conf.json`, [docs](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server)) → the browser only talks to the dev server, no CORS issues. The API must run with the `https` launch profile.
- An HTTP interceptor adds the `Accept-Language` header based on the active Transloco language.
- **TypeScript types generated from the OpenAPI document** (#50): the API build writes `apps/api/openapi/RecipEBook.Api.json`, `openapi-typescript` turns it into `libs/web/shared/api-types`, and the models libs name those types. Types aren't written twice, and CI fails when they drift.

---

## 4. Architecture

### From the code to production

The app ships as **one container image**: the ASP.NET Core API also serves the Angular build, so the browser talks to a single origin. Locally, PostgreSQL runs in Docker; in production, the container runs on Azure Container Apps and the database on Neon.

```mermaid
flowchart TB
  subgraph build["Build: from the code to an image"]
    direction LR
    code["Developer PC<br/>Nx monorepo: Angular + ASP.NET Core<br/>runs locally with PostgreSQL in Docker"]
    repo["GitHub repository<br/>pull request, then main"]
    actions["GitHub Actions<br/>CI: format, lint, test, build<br/>then Image workflow: docker build"]
    ghcr[("ghcr.io<br/>image tagged<br/>with the commit")]
    code -->|git push| repo --> actions -->|green on main| ghcr
  end

  subgraph run["Run: development, then production"]
    direction LR
    user["Browser or<br/>installed PWA"]
    app["Azure Container Apps, France Central<br/>two apps: development, production<br/>HTTPS ingress, container on port 8080:<br/>ASP.NET Core API + Angular build"]
    neon[("Neon PostgreSQL 18, Frankfurt<br/>one project per environment")]
    user -->|HTTPS| app -->|pooled connection string,<br/>stored as a secret| neon
  end

  build -->|"Deploy workflow: migrations, then the image<br/>main to development at once,<br/>the same image to production once approved"| run
```

### Inside the app

```mermaid
flowchart LR
  subgraph web["Angular app: apps/web + libs/web"]
    direction TB
    feature["feature libs<br/>routed, lazy-loaded pages"]
    ui["ui libs<br/>presentational components"]
    dataaccess["data-access libs<br/>httpResource reads,<br/>HttpClient writes"]
    types["shared/api-types<br/>TypeScript types generated<br/>from the OpenAPI document"]
    sw["Angular service worker<br/>app shell and API reads<br/>cached for offline"]
    feature --> ui
    feature --> dataaccess
    types -.-> dataaccess
    dataaccess --> sw
  end

  subgraph api["ASP.NET Core API: apps/api"]
    direction TB
    endpoints["Minimal API endpoints<br/>Features: one file per<br/>query or command"]
    identity["ASP.NET Core Identity<br/>cookie session, antiforgery"]
    ef["EF Core AppDbContext<br/>migrations,<br/>Data Protection keys"]
    endpoints --> ef
    identity --> ef
  end

  db[("PostgreSQL")]

  sw -->|/api JSON| endpoints
  endpoints -.->|OpenAPI, at build| types
  ef --> db
```

### Target tree

```
recip-e-book/
├── README.md                       ← this file (plan + progress)
├── CLAUDE.md                       ← pointer for Claude agents
├── nx.json                         ← plugins (@nx/angular, @nx/dotnet), cache, targetDefaults
├── package.json
├── tsconfig.base.json              ← path aliases to libs (@recip-e-book/...)
├── RecipEBook.slnx                 ← .NET solution (for the IDE and MSBuild)
├── .editorconfig
├── .github/workflows/ci.yml        ← phase 9 (nx affected)
├── docs/decisions/                 ← short decision records (ADRs) if needed
├── apps/
│   ├── web/                        ← Angular app (shell): app.config.ts, app.routes.ts, layout, landing page
│   │   └── src/
│   │       ├── proxy.conf.json     ← dev server proxy: /api/** → https://localhost:7288
│   │       └── app/transloco-loader.ts   ← loads public/i18n/<lang>.json
│   │   └── public/i18n/            ← en.json, fr.json
│   ├── api/                        ← RecipEBook.Api.csproj
│   │   ├── Program.cs
│   │   ├── Domain/                 ← entities: Recipe, Ingredient, RecipeStep, Tag
│   │   ├── Infrastructure/Persistence/   ← AppDbContext, EF configurations, Migrations/
│   │   ├── Features/Recipes/       ← one file per use case (Create, Get, List, Update, Delete)
│   │   ├── Features/Tags/
│   │   ├── Common/                 ← extensions, errors, localization
│   │   └── Resources/              ← .resx error messages (phase 8)
│   └── api-tests/                  ← RecipEBook.Api.Tests.csproj (xUnit)
└── libs/
    └── web/
        ├── recipes/
        │   ├── feature/            ← routed pages (list, detail, edit) + recipes.routes.ts
        │   ├── data-access/        ← read resources (httpResource), recipe-api.ts (HttpClient writes)
        │   ├── models/             ← TS models of the API DTOs (type:util, usable by every layer)
        │   └── ui/                 ← presentational components: recipe-card, ingredient-list…
        ├── planner/
        │   ├── feature/            ← week page, add and edit dialogs, meal moments page, date helpers
        │   ├── data-access/        ← moments and plan entries resources, meal-plan-api.ts
        │   ├── models/
        │   └── ui/                 ← plan-entry card
        ├── accounts/
        │   ├── feature/            ← sign in and sign up pages
        │   └── data-access/        ← session, sign in / up / out commands, route guards
        └── shared/
            ├── ui/                 ← generic Tailwind components: button, input, dialog, tag-chip, theme menu…
            ├── api-types/          ← TypeScript types generated from the API's OpenAPI document (#50)
            ├── i18n/               ← languages, Accept-Language interceptor, title strategy, <html lang>
            └── util/               ← pipes (duration), helpers
```

### Nx tags & dependency rules

| Lib tag            | Can import                             |
| ------------------ | -------------------------------------- |
| `type:app`         | anything                               |
| `type:feature`     | `feature`, `data-access`, `ui`, `util` |
| `type:data-access` | `data-access`, `util`                  |
| `type:ui`          | `ui`, `util`                           |
| `type:util`        | `util`                                 |

Plus `scope:recipes` / `scope:shopping` / `scope:planner` / `scope:accounts` / `scope:shared` (`scope:accounts` may only import itself and `scope:shared`): a `scope:recipes` or `scope:shopping` lib can import `scope:shared`, not the other way around. `scope:recipes` can also import `scope:shopping` (a recipe can be added to a shopping list), never the reverse, so the two scopes can't form a cycle. `scope:planner` can import `scope:recipes` and `scope:shopping`, and neither imports it.

Enforced by `@nx/enforce-module-boundaries` in the root `eslint.config.mjs` ([docs](https://nx.dev/docs/features/enforce-module-boundaries)). A project must satisfy every constraint matching one of its tags (its `type:` rule **and** its `scope:` rule).

### Principles

- **Frontend**: split between _feature_ (pages, data-connected, routed) and _ui_ (presentational, only `input()` / `output()`). Feature routes are **lazy loaded** (`loadChildren`), and so is each page inside them (`loadComponent`): a routes file never imports a page as a value.
- **Data**: each `data-access` lib exposes typed models, **read resources** built with `httpResource()` (reactive to signal parameters such as filters) and **write methods** built with `HttpClient` (create, update, delete). After a write, the caller reloads the affected resources (`reload()`). Components never make direct HTTP calls: keeping all fetching inside `data-access` lets us change the strategy later (a store such as NgRx SignalStore, or a cache library) without touching features and UI, as the app grows (#92).
- **i18n**: no hardcoded UI text: templates use one `*transloco="let t"` per template and `t('recipes.list.heading')`; code uses `translateSignal()`; route `title`s are keys translated by `TranslocoTitleStrategy`. Keys are nested by feature (`recipes.list.heading`).
- **Backend**: each file in `Features/Recipes` holds a complete use case (request DTO, handler, response DTO). Entities **never** leave the API: we return DTOs.
- **CQRS (basic level: separate models, single data store)**, as described in the [CQRS pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs) ("Separate models in a single data store"):
  - each use case file is **either a query or a command**, named after it (`ListRecipes`, `GetRecipe` = queries; `CreateRecipe`, `UpdateRecipe`, `DeleteRecipe` = commands);
  - **queries** "never alter data": they return read DTOs built by projection (`Select`), no domain logic, no tracked entity;
  - **commands** express a business intent, take their own request model (never a read DTO), validate it, change entities and save; they return only what the client needs (e.g. `201 Created` + `Location`, `204 No Content`);
  - read and write models live in separate types, even when they look alike.
- **No premature abstraction**: no generic repository on top of EF Core (the `DbContext` already is a unit of work), no MediatR (handlers are plain static methods mapped by Minimal APIs).
- **Dates are UTC everywhere** (stored and returned with a `Z`); conversion to local time only happens in the UI.

---

## 5. Data model & API

### Entities

Code in `apps/api/Domain/` (namespace `RecipEBook.Api.Domain`).

```
Recipe (entity)
├── Id              Guid             ← generated by EF Core on insert (convention)
├── Title           string           (required)
├── Description     string?          ← the recipe's "story"
├── Servings        int?
├── PrepTimeMinutes int?
├── CookTimeMinutes int?
├── Notes           string?          ← "I improvised a bit…", variants, ideas
├── OwnerId         string?          ← the account (Identity user id); null for data from before accounts, until claimed
├── CreatedAt       DateTime (UTC)
├── UpdatedAt       DateTime (UTC)
├── Ingredients     List<Ingredient> ← complex collection, stored as JSON, order kept
│     ├── Name      string           (required)
│     ├── Quantity  decimal?         ← optional: "a pinch", "to taste"
│     └── Unit      string?          ← free text (g, ml, tbsp, piece…)
├── Steps           List<RecipeStep> ← complex collection, stored as JSON, order kept
│     └── Instruction string         (required)
└── Tags            List<Tag>        ← many-to-many (join table RecipeTag by convention)

Tag (entity, fixed catalog — TagCatalog, inserted by migrations)
├── Key             string           (primary key, stable English key: "gluten-free")
├── Category        TagCategory      (Course, Diet, MainIngredient, CookingMethod, Season, Occasion, Cuisine, Practical; stored as text)
└── Recipes         List<Recipe>

MealMoment (entity, named by the user: « Midi », « Goûter »…)
├── Id              Guid
├── Name            string           (required)
├── Position        int              ← place in the day, from 0
└── OwnerId         string           (required)

PlanEntry (entity, one thing planned on a day)
├── Id              Guid
├── Date            DateOnly         ← a calendar day, without time zone
├── Moment          MealMoment?      ← null for no moment in particular, or once it is deleted
├── Recipe          Recipe?          ← null for a free item, or once it is deleted
├── Name            string           ← the free item, or the recipe's title when it was planned
├── Servings        int?             ← planned; required when adding a recipe
├── Eaten           bool
├── EatenServings   decimal?         ← null until eaten
├── CreatedAt       DateTime (UTC)   ← order of the entries within a day
└── OwnerId         string           (required)
```

Modeling choices (2026-10-18, from the EF Core docs):

- **`Ingredient` and `RecipeStep` are complex types** (immutable `record`s): they have no identity of their own and only exist inside a recipe, which is what [complex types](https://learn.microsoft.com/en-us/ef/core/modeling/complex-types) are for. In EF Core 10, complex collections are mapped to a JSON column (`ComplexCollection(...).ToJson()`, configured in #12). No join, no `Position` column, and replacing all ingredients on `PUT` is a plain assignment.
- **`DateTime` in UTC** rather than `DateTimeOffset`: chosen for SQLite, which can't compare or order `DateTimeOffset` in the database ([SQLite provider](https://learn.microsoft.com/en-us/ef/core/providers/sqlite/limitations)). PostgreSQL stores them as `timestamp with time zone`, in UTC and to the microsecond, and Npgsql refuses to write a non-UTC `DateTime` there ([Npgsql date and time](https://www.npgsql.org/doc/types/datetime.html)).
- **`decimal` for quantities**: `numeric` on PostgreSQL, and a JSON number inside the ingredients.
- **`Guid` keys**, generated by EF Core when the value is `Guid.Empty` ([generated values](https://learn.microsoft.com/en-us/ef/core/modeling/generated-properties)), so `Id` is not `required`.

> Units are **free text** entered by the user, so they're not translated (a list of predefined, translated units may come as a bonus). Tags come from a **fixed catalog** (#116) and are translated on the frontend (`tags.<key>`, `tagCategories.<category>`).

### REST endpoints (`/api` prefix)

| Method   | Route                                      | Description                                                                                 |
| -------- | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `GET`    | `/api/recipes?search=&tag=&limit=&cursor=` | A page of summaries (id, title, tags, total time), most recently updated first              |
| `GET`    | `/api/recipes/{id}`                        | Full details                                                                                |
| `POST`   | `/api/recipes`                             | Create → `201 Created` + `Location`                                                         |
| `PUT`    | `/api/recipes/{id}`                        | Full replace (ingredients/steps included)                                                   |
| `DELETE` | `/api/recipes/{id}`                        | Delete → `204 No Content`                                                                   |
| `GET`    | `/api/tags`                                | Tag catalog (key, category) for the tag picker                                              |
| `GET`    | `/api/shopping-lists?limit=&cursor=`       | A page of lists (id, name, item and checked counts), most recently updated first            |
| `GET`    | `/api/shopping-lists/{id}`                 | One list with its items (and the recipe each was copied from)                               |
| `POST`   | `/api/shopping-lists`                      | Create a list → `201 Created` + `Location`                                                  |
| `PUT`    | `/api/shopping-lists/{id}`                 | Rename a list                                                                               |
| `DELETE` | `/api/shopping-lists/{id}`                 | Delete a list and its items                                                                 |
| `POST`   | `/api/shopping-lists/{id}/items`           | Add a free item → `201 Created` with its id                                                 |
| `PUT`    | `/api/shopping-lists/{id}/items/{itemId}`  | Replace an item (name, quantity, unit, checked)                                             |
| `DELETE` | `/api/shopping-lists/{id}/items/{itemId}`  | Remove an item                                                                              |
| `DELETE` | `/api/shopping-lists/{id}/checked-items`   | Remove the checked items                                                                    |
| `POST`   | `/api/shopping-lists/{id}/recipes`         | Copy a recipe's ingredients (optionally scaled to servings) → `200` with the count          |
| `POST`   | `/api/shopping-lists/{id}/recipes/batch`   | Copy several recipes at once, each for its own servings, all or nothing → `200`             |
| `GET`    | `/api/meal-moments`                        | The user's moments, in the order of the day                                                 |
| `POST`   | `/api/meal-moments`                        | Add a moment at the end → `201 Created` with its id                                         |
| `PUT`    | `/api/meal-moments/{id}`                   | Rename a moment                                                                             |
| `PUT`    | `/api/meal-moments/order`                  | Reorder the moments: all their ids, in the new order                                        |
| `DELETE` | `/api/meal-moments/{id}`                   | Delete a moment; its entries stay, without a moment                                         |
| `GET`    | `/api/plan-entries?from=&to=`              | The entries of a period, both days included (31 days at most), with their recipe's servings |
| `POST`   | `/api/plan-entries`                        | Plan a recipe or a free item → `201 Created` with its id                                    |
| `PUT`    | `/api/plan-entries/{id}`                   | Replace an entry: move it, change its servings, check it as eaten                           |
| `DELETE` | `/api/plan-entries/{id}`                   | Remove an entry                                                                             |
| `GET`    | `/api/auth/session`                        | Signed-in email (or null), whether registration is open; writes the antiforgery cookie      |
| `POST`   | `/api/auth/register`                       | Create an account and sign in → `204`; `403` while registration is closed                   |
| `POST`   | `/api/auth/login`                          | Sign in → `204`; `401` with one generic message                                             |
| `POST`   | `/api/auth/logout`                         | Sign out → `204`                                                                            |
| `GET`    | `/health`                                  | Healthcheck                                                                                 |

Every `/api` endpoint but `/api/auth` needs a signed-in user (`401` otherwise) and only reaches that user's data: another user's recipe or list is a `404`. Every write sends the antiforgery token (`X-XSRF-TOKEN`), or gets a `400`.

Errors: `400` (validation, ProblemDetails with `errors`), `401` (not signed in), `404` (ProblemDetails). Signing in and signing up share a limit of 10 attempts per minute and per client IP address, then `429` with `Retry-After`.

Paged lists return `{ items, nextCursor }`: `limit` is 20 by default and 50 at most, and `nextCursor` (null on the last page) is sent back as `cursor` for the next page.

---

## 6. Roadmap (phases)

Tasks are tracked on the **[GitHub project board](https://github.com/users/Patajuade/projects/2)**: one milestone per phase, one issue per task (labels `area:frontend`, `area:backend`, `area:infra`, `area:i18n`, `type:test`, `bonus`). This section only keeps the big picture: what each phase teaches and how we know it's done.

Each task (issue) = one `<type>/<issue>-<short-slug>` branch (e.g. `feat/15-list-recipes`), [Conventional Commits](https://www.conventionalcommits.org/) **in English** referencing their issue (`Closes #15`), then a pull request into `main`. **PRs are reviewed and merged manually by the developer.**
A phase is **done** when all its milestone issues are closed and its validation criteria are met.

### Phase 0 — Environment

**Tasks:** [Phase 0 milestone](https://github.com/Patajuade/recip-e-book/milestone/1)

- **Validation**: `node -v` ≥ 24, `dotnet --list-sdks` lists 10.x.

### Phase 1 — Nx workspace

**Tasks:** [Phase 1 milestone](https://github.com/Patajuade/recip-e-book/milestone/2)

- **Validation**: `nx graph` opens, `git status` clean after commit.

### Phase 2 — Backend foundations

**Tasks:** [Phase 2 milestone](https://github.com/Patajuade/recip-e-book/milestone/3)

- **Concepts**: hosting model, DI container (`builder.Services`), middleware pipeline, configuration (`appsettings`, `IOptions`), MSBuild ↔ Nx integration.
- **Validation**: the API starts, `/health` returns 200, `/scalar` shows the docs, tests pass via Nx.

### Phase 3 — Domain & persistence

**Tasks:** [Phase 3 milestone](https://github.com/Patajuade/recip-e-book/milestone/4)

- **Concepts**: migrations, 1-n and n-n relationships, change tracking, `AsNoTracking`, projections.
- **Validation**: the database is created, demo recipes are present.

### Phase 4 — Recipe CRUD API

**Tasks:** [Phase 4 milestone](https://github.com/Patajuade/recip-e-book/milestone/5)

- **Concepts**: model binding, `Results<Ok<T>, NotFound>`, LINQ → SQL projections, handling child collections on update.
- **Validation**: the full CRUD is usable from Scalar, tests pass.

### Phase 5 — Frontend foundations

**Tasks:** [Phase 5 milestone](https://github.com/Patajuade/recip-e-book/milestone/6)

- **Concepts**: `app.config.ts` (providers), bootstrap, router, standalone components, DI, functional interceptors, Nx Angular libs.
- **Validation**: `nx serve web` shows the Tailwind-styled layout, navigation works, switching EN ↔ FR updates the UI without a page reload.

### Phase 6 — Browse recipes

**Tasks:** [Phase 6 milestone](https://github.com/Patajuade/recip-e-book/milestone/7)

- **Concepts**: signals, `computed`, `input()` / `output()`, `@if` / `@for` (with `track`), pipes, smart vs dumb components, `httpResource()` (signal-based reads), `HttpClient` and Observables (the bare minimum).
- **Validation**: list and detail show API data, in EN and FR.

### Phase 7 — Create & edit a recipe

**Tasks:** [Phase 7 milestone](https://github.com/Patajuade/recip-e-book/milestone/8)

- **Concepts**: Signal Forms (model, schema, `applyEach`, `linkedSignal` pre-filling), validators, functional guards, CDK (dialog, overlay, drag-drop), writes with `HttpClient` and reloading the affected resources.
- **Validation**: I can write my improvised soup from A to Z, edit it, delete it. The list updates without reloading.

### Phase 8 — UX polish, backend i18n & state

**Tasks:** [Phase 8 milestone](https://github.com/Patajuade/recip-e-book/milestone/9)

- **Validation**: the app is pleasant on mobile and desktop, fully translated, server errors included.

### Phase 9 — Quality & tooling

**Tasks:** [Phase 9 milestone](https://github.com/Patajuade/recip-e-book/milestone/10)

- **Validation**: green CI.

### Phase 10 — Bonus (pick any, in any order)

**Tasks:** [Phase 10 milestone](https://github.com/Patajuade/recip-e-book/milestone/11)

### Phase 11 — Shopping lists & PWA

**Tasks:** [Phase 11 milestone](https://github.com/Patajuade/recip-e-book/milestone/12)

Added on 2026-10-24 at the developer's request.

- **PWA** (#58): installable, the app shell and the recipes already viewed stay readable offline; creating and editing stay online.
- **Shopping lists** (#139–#142): several named lists stored by the API (the same lists on every device), filled from a recipe's ingredients (« Ajouter à la liste ») or by hand, items checked off in the store.
- **Validation**: on a phone, install the app, add a recipe to a list, then check the items off in a store.

### Phase 12 — Meal planner

**Tasks:** [Phase 12 milestone](https://github.com/Patajuade/recip-e-book/milestone/13)

Added on 2026-10-25 at the developer's request, with phases 13 and 14.

- Meal moments defined by the user (a default set to rename, reorder or delete), a week of plan entries (a recipe with servings, or a free item), entries checked as eaten with the eaten servings (#146, done: the API; #147, done: the week page, without moving a meal; #148, done: managing the moments).
- The week's shopping list from the planned recipes (#149, done: each recipe once, for the servings to cook).
- The week page says what it is for, and a free meal can become a recipe (#227).
- **Validation**: plan a week on the phone, check the meals eaten, shop for the week.

### Phase 13 — Foods & structured ingredients

**Tasks:** [Phase 13 milestone](https://github.com/Patajuade/recip-e-book/milestone/14)

- Nutrition needs to know what an ingredient contains: today ingredients are free text. Foods come from the ANSES **Ciqual** table (generic foods, #150) and **Open Food Facts** (packaged products, barcode, ODbL, #151).
- Ingredient lines linked to a food, with quantities convertible to grams (#152, with #57), then nutrition per recipe (#153).
- **Validation**: a recipe shows its nutrition per serving, and what isn't counted.

### Phase 14 — Nutrition & dashboard

**Tasks:** [Phase 14 milestone](https://github.com/Patajuade/recip-e-book/milestone/15)

- Intake from the entries checked as eaten (#154), compared with reference values (#155). The user chooses a generic profile or a personal one; the personal profile is health data and comes **only after authentication** (#53, #156).
- A dashboard with accessible charts (#157). Informative only, not medical advice.
- **Validation**: after a week of checked meals, the dashboard shows the intake and the gaps.

### Phase 15 — Environments & deployment

**Tasks:** [Phase 15 milestone](https://github.com/Patajuade/recip-e-book/milestone/16)

Added on 2026-10-30 at the developer's request, to do **after user accounts** (#53).

- **Hosting and production database**: #91 (done: PostgreSQL) and #60 (done: Azure Container Apps for the app, Neon for PostgreSQL; live at https://recip-e-book.purpledesert-21afd489.francecentral.azurecontainerapps.io).
- **Two environments** (#183, done): development and production, each with its own database. Development data and accounts never reach production. `main` feeds development; production gets the same image, on demand.
- **Automatic deployment** (#184, done): the Deploy workflow runs once the image of a `main` commit is published. Development gets it at once; production gets the same image after the developer approves. Each environment has its own GitHub environment and secrets. Migrations are applied on each deployment, and the app is served over HTTPS. Rate limiting sign-in and sign-up moved to #213.
- **Rate limiting** (#213, done): 10 sign-in and sign-up attempts per minute and per client IP address.
- **Validation**: the production app runs on its own, without the development PC. A change reaches development, then production, without a manual step on the server. The phase 11 phone validation is done on production.

---

## 7. Progress & log

**Current phases: 11 — Shopping lists & PWA, and the end of 8 — UX polish, backend i18n & state** (phases 0–7 done; phases 12–15 planned)

- Task-level progress: [project board](https://github.com/users/Patajuade/projects/2) (Todo / In Progress / Done).
- Phase-level progress: [milestones](https://github.com/Patajuade/recip-e-book/milestones) (open/closed issue ratio).

### Decisions

<!-- Add any decision that departs from the plan here, with the date and the reason. -->

- 2026-10-17 — Initial stack and plan defined (this document).
- 2026-10-17 — **Nx** chosen (official `@nx/angular` + `@nx/dotnet` plugins) over the plain Angular CLI: already familiar tool.
- 2026-10-17 — **Tailwind v4 + Angular CDK** over Angular Material: Tailwind already familiar, the CDK provides behavior without imposing styles.
- 2026-10-17 — **EN/FR i18n with Transloco** (runtime) over `@angular/localize` (one build per language). _Replaced on 2026-10-18, see below._
- 2026-10-17 — **TanStack Query (Angular adapter)** over `httpResource()` alone: already familiar, handles caching and invalidation. Adapter still _experimental_ → pinned version. _Replaced on 2026-10-18, see below._
- 2026-10-17 — **Documentation and commits in English**; conversation with the agent in French.
- 2026-10-17 — **Kanban on GitHub Projects** (over Notion): issues link to commits/PRs and everything stays in the repo.
- 2026-10-17 — **One branch + PR per issue**, merged manually by the developer (the agent never merges into `main`).
- 2026-10-17 — **Node managed with fnm** (`.nvmrc` = 24). The system Node 18 stays fnm's default so other projects on the machine are unaffected.
- 2026-10-17 — **dotnet-ef as a local tool** instead of a global install: version pinned in the repo, restored with `dotnet tool restore`. Manifest in `.config/dotnet-tools.json`, the [documented location](https://learn.microsoft.com/en-us/dotnet/core/tools/local-tools-how-to-use) (moved there in #72).
- 2026-10-17 — **Nx AI agent config kept** (`.claude/settings.json` enabling the official Nx Claude Code plugin, Nx block in `CLAUDE.md`), as generated by `nx init`.
- 2026-10-18 — **`@nx/dotnet` added in #8, together with the first .NET projects**, following the order of the plugin README (`nx add` → configure `nx.json` → `dotnet new`). v23.3.0 crashes the project graph ("No project files provided") when it finds `global.json` without any `.csproj`.
- 2026-10-18 — **Official docs only**: after an audit of phases 0–1, every install and config step must follow the official docs of the tool, cited in the PR; when in doubt, ask the developer (see section 8). Audit follow-ups:
  - `nx init` redone interactively by the developer, on a `package.json` created with `npm init -y` and cleaned with `npm pkg` (#71).
  - nx install script **denied** (`npm install-scripts deny nx`): it only checks the platform and updates the Nx Cloud client, which isn't used (#71).
  - `.editorconfig` and `.gitignore` rebuilt from the official templates (Nx Angular template + `dotnet new editorconfig` / `dotnet new gitignore`); VS Code settings limited to what the Prettier extension documents (#73).
  - The plan's API names (sections 3–6) and the planning issues were written from memory: verify them against the official docs when starting each task. Known gap: the Nx 23 Angular application generator has no Tailwind option, so Tailwind is set up from Tailwind's own Angular guide (#23).
- 2026-10-18 — **Teaching mode in practice**: the developer runs the commands and writes the code herself when she wants to; the agent prepares the steps from the official docs, then reviews and verifies before committing. She can also ask the agent to do a task (e.g. #10).
- 2026-10-18 — **Backend project layout**: `RecipEBook.slnx` at the root, `apps/api` (`RecipEBook.Api`, `dotnet new webapi`) and `apps/api-tests` (`RecipEBook.Api.IntegrationTests`, xUnit 2.9.3), following the Nx example (`apps/`) and the Microsoft advice to keep integration tests in their own project.
- 2026-10-18 — **HTTPS kept in development** (template default); the dev certificate is trusted locally with `dotnet dev-certs https --trust`.
- 2026-10-18 — **Scalar** as the OpenAPI UI (documented by Microsoft next to Swagger UI and ReDoc); the OpenAPI document itself comes from the built-in `Microsoft.AspNetCore.OpenApi` (Swashbuckle left the templates in .NET 9, see dotnet/aspnetcore#54599).
- 2026-10-18 — **Health check on `/health`** (the docs' example uses `/healthz`; `/health` matches section 5). The `/api` route group is created with the first real endpoint (#15) instead of an empty group in #9.
- 2026-10-18 — **Postman local files ignored** (`/.postman/`, `/postman/`): they're created by the Postman VS Code extension and not shared (#82).
- 2026-10-18 — **CQRS at the basic level, without MediatR** (developer's request): queries and commands are separate use cases with separate read/write models, in a single SQLite database (see section 4). MediatR isn't used: Minimal API handlers already give one file per use case, and MediatR moved to a dual open-source/commercial license in July 2025.
- 2026-10-18 — **Search on a normalized `SearchTitle`** (#15): SQLite only folds the case of ASCII letters, so titles are also stored lowercase and accent-free for searching.
- 2026-10-18 — **UTC `DateTime` converter** (#16): SQLite doesn't keep `DateTime.Kind`; a value converter marks dates read from the database as UTC, so the API returns them with a `Z` ([value conversions](https://learn.microsoft.com/en-us/ef/core/modeling/value-conversions#specify-the-datetimekind-when-reading-dates)).
- 2026-10-18 — **Frontend libs** (#24): the six section-4 libs are generated with `@nx/angular:library`. Project names include the folder path (`web-recipes-ui`, `web-shared-ui`…) because two libs are called `ui`; import paths follow (`@recip-e-book/web-recipes-ui`). Default selector prefix `lib`. `shared/i18n` is tagged `type:util` so every layer can use it. No unit test runner in libs for now (`--unitTestRunner=none`): the frontend test setup is chosen in phase 9. Lint targets converted to the inferred plugin (`convert-to-inferred`), as for the app. The feature / ui / data-access / util split is an **Nx convention** ([Tag in Multiple Dimensions](https://nx.dev/docs/guides/enforce-module-boundaries/tag-multiple-dimensions)), not an Angular one: the [Angular style guide](https://angular.dev/style-guide) only asks to organize code by feature area. Kept on purpose (developer's choice) so that ESLint enforces the layers instead of relying on folder conventions.
- 2026-10-18 — _Replaced on 2026-10-19 (#105), see below._ **Angular i18n (`@angular/localize`) instead of Transloco** (#25, developer's choice: prefer the official tool). Source locale `en-US`, translated locale `fr`, XLIFF 1.2 (default format). Translated at build time: switching language reloads the page on the other locale's subdirectory; the dev server serves one locale at a time (`nx serve web` = English, `--configuration=fr` = French). Set up by running Angular's own `ng-add` schematic through Nx (`nx g @angular/localize:ng-add --project=web`), then the `i18n` / `localize` options from [Merge translations](https://angular.dev/guide/i18n/merge) (`localize: true` only in the `production` configuration) and an `extract-i18n` target using `@angular/build:extract-i18n`.
- 2026-10-18 — **Angular resources instead of TanStack Query** (#26, developer's choice: prefer the official tool). `httpResource()`, `resource()` and `rxResource()` are stable since Angular 22, while `@tanstack/angular-query-experimental` is still experimental ("breaking changes will happen in minor AND patch releases"). Reads use `httpResource()`; writes use `HttpClient`, as the docs advise ("Avoid using httpResource for mutations like POST or PUT"). `HttpClient` needs no setup: it "is available for injection by default in Angular v21 and later" and uses `fetch` by default ([setup](https://angular.dev/guide/http/setup)); `provideHttpClient(withInterceptors(...))` is only added with the first interceptor (#27). Trade-off: no shared cache, writes reload the affected resources. **Revisit when the app grows** (multi-user, companion app #92): the fetching strategy is contained in `data-access` libs.
- 2026-10-18 — **Dev proxy targets the HTTPS endpoint** (#28): `/api/**` → `https://localhost:7288` with `"secure": false` (as in the [Angular example](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server); the dev certificate is trusted by Windows, not by Node). Targeting `http://localhost:5047` would break with the `https` profile: `UseHttpsRedirection` answers `307` to the HTTPS port and the browser would leave the dev server. Frontend and backend run in two terminals: the inferred `RecipEBook.Api:watch` target uses the default (`http`) profile, and the planned `nx run-many -t serve` doesn't apply (the API has no `serve` target).
- 2026-10-19 — **Back to Transloco (v8) instead of Angular i18n** (#105, developer's choice). Build-time i18n proved too constraining: one build per locale, no SPA fallback with a simple static server (`serve-static` needed `spa: false`), no switching in `nx serve`, hand-edited XLIFF. **v8.4** is the current stable version; the docs home already describes v9 (alpha), so we follow the [v8 docs](https://jsverse.gitbook.io/transloco/docs/docs-v8/). Setup with the Nx path of the docs (`nx g @jsverse/transloco:ng-add --project=web --langs=en,fr --path=../public/i18n/`, the path is relative to `apps/web/src`), then three fixes to the generated code: a duplicate `provideHttpClient()` that would have dropped our interceptor, the loader URL (`/i18n/<lang>.json`) and `transloco.config.ts`'s path. Keys kept from the XLIFF IDs (the official `ng-migrate` schematic would generate kebab-case keys from the texts). Initial language: remembered one, else browser language, else `en` (`@jsverse/transloco-persist-lang` with `getLangFn`). Route titles are keys translated by a custom `TitleStrategy`; `<html lang>` follows the active language.
- 2026-10-19 — **Recipe models in their own lib** (#33): `libs/web/recipes/models` (`type:util`, `scope:recipes`). The recipe card (`type:ui`) needs `RecipeSummary`, and module boundaries forbid `ui` → `data-access` even for type-only imports (checked with a probe import). A `util` lib can be imported by every layer.
- 2026-10-20 — **Transloco Locale for dates and numbers** (#35, developer's choice) over Angular's `date` / `number` pipes: they follow the active Transloco language without passing a locale to every call, and need no `registerLocaleData` (native `Intl`). `LOCALE_ID` stays `en-US` and isn't used.
- 2026-10-20 — **Durations with the native `Intl.DurationFormat`** (#36, developer's choice): `DurationPipe` in `libs/web/shared/util` (`{{ minutes | duration: lang() }}`, style `short`: "1 hr, 15 min" / "1 h et 15 min", zero units omitted), so no duration strings to translate. It is [Baseline 2025](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat) (newly available, recent browsers only) and needs `es2025.intl` in the TypeScript `lib` (`tsconfig.base.json`). The pipe is pure: the language is passed as an argument (Transloco `activeLang` signal), so it recomputes when it changes.
- 2026-10-20 — **Fixed, translated tag catalog** (#116, developer's choice; replaces free-text tags). 101 tags in 8 categories, built from [schema.org Recipe](https://schema.org/Recipe) (`recipeCategory`, `recipeCuisine`, `cookingMethod`, `suitableForDiet` / [RestrictedDiet](https://schema.org/RestrictedDiet)) and recipe-organization guides. Inserted with EF Core [model managed data](https://learn.microsoft.com/en-us/ef/core/modeling/data-seeding#model-managed-data) (`HasData`), meant for "static data that's not expected to change outside of migrations". The stable English key is the primary key, so no generated ids to pin; it is also what the API returns and what URLs use (`?tag=vegetarian`). The migration first deletes the old free-text tags (they can't be mapped to keys); local databases were recreated (`dotnet ef database drop` + `database update`). Adding a tag = edit `TagCatalog` + a migration + both translation files.
- 2026-10-20 — **Built-in Minimal API validation for commands** (#17): `AddValidation()` + DataAnnotations on the request records ([docs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/validation?view=aspnetcore-10.0)), `IValidatableObject` for the items of the steps list; tags are checked against the catalog in the handler (400 "Unknown tag" with the same ProblemDetails shape, via `TypedResults.ValidationProblem`). Invalid requests get a 400 ProblemDetails with `errors` keyed by property path (`Ingredients[0].Name`). Creation returns `201` + `Location` (`CreatedAtRoute` on `GetRecipe`) and only `{ id }`.
- 2026-10-20 — **Shared write model for POST and PUT** (#18): both commands receive a whole recipe, so they share `RecipeInput` (validation, tag loading, `ApplyTo`). CQRS still holds: the split is between read DTOs and write models, not between commands. `RecipeInput` never contains the id or the dates (no mass assignment): `PUT /api/recipes/{id}` takes the id from the route only, keeps `CreatedAt`, sets `UpdatedAt`, and **replaces everything** (fields left out become empty), then returns `204 No Content`; unknown id → 404. Concurrent edits: last write wins for now (single user).
- 2026-10-20 — **DELETE with `ExecuteDeleteAsync`** (#19): one SQL `DELETE` without loading the recipe ([docs](https://learn.microsoft.com/en-us/ef/core/saving/execute-insert-update-delete)); it returns the number of affected rows, so 0 → 404. Its `RecipeTag` links go through the database cascade (`onDelete: Cascade`; e_sqlite3 enables foreign keys, checked on a copy of the database). Hard delete for now (no soft delete / trash). Deleting twice gives 204 then 404: the effect is idempotent, which is what HTTP requires of DELETE, not the status code.
- 2026-10-20 — **`GET /api/tags`** (#20): the catalog as `[{ key, category }]`, in `TagCatalog` order (the database has no order), with the category in camelCase (`mainIngredient`) like the frontend `tagCategories.*` keys. The frontend groups and translates them.
- 2026-10-20 — **Integration tests on in-memory SQLite** (#21, developer's choice). `RecipeBookApiFactory` follows the [ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) sample: it replaces the app's `DbContext` registration with an open `DataSource=:memory:` connection and applies the real migrations when the host starts (schema + tag catalog, so migrations are tested too). Replacing the registration also removes the development demo seeding, so tests never see demo data and never touch `recipebook.db`. SQLite is our production database for now, which is what [EF Core recommends testing against](https://learn.microsoft.com/en-us/ef/core/testing/). One database per test class (`IClassFixture`); each test creates its own data, so test order doesn't matter. 25 tests, one class per use case (`Recipes/`, `Tags/`); a mutation check confirmed they catch a regression.
- 2026-10-21 — **Signal Forms instead of Reactive Forms** (#37, developer's choice). All the APIs used are `@publicApi 22.0` (stable): `form()`, `FormField`, `FormRoot`, `required` / `maxLength` / `min` / `max`, `applyEach`, `submit()` ([guide](https://angular.dev/guide/forms/signals/overview): "Signal Forms work best in new applications built with signals"). The form model (`recipe-form.ts`) is not the API format: empty texts are `''`, empty numbers `null` (checked in the `FormField` source), steps are `{ text }` objects so items keep their identity. Rules mirror the API ones (the API stays the source of truth); blank ingredient/step lines are not errors and will be left out of the request (#38). Edit mode pre-fills the model with `linkedSignal` from the detail resource. Errors are shown by `FieldErrors` (`shared/ui`) once a field is touched; `submit()` touches every field.
- 2026-10-21 — **Home-made `LabeledField` instead of Angular Material** (#123, developer's choice). Material's own [form field docs](https://github.com/angular/components/blob/main/src/material/form-field/form-field.md) leave error messages to the template ("it is up to the consumer to toggle which messages should be displayed"), so it wouldn't remove the per-field markup; Tailwind recommends a component for multi-element duplication and a `@layer components` class for a single element ([managing duplication](https://tailwindcss.com/docs/styling-with-utility-classes#managing-duplication)). `lib-labeled-field` (`shared/ui`) wraps label + projected control + `FieldErrors`; it adds what `[formField]` doesn't set (checked in its source): the control's `id` for the label's `for`, `aria-invalid` and `aria-describedby` (via `contentChild(FormField)` + `afterRenderEffect`); errors sit in an `aria-live="polite"` region. Controls share the global `.form-control` class (`styles.css`), red border when `aria-invalid`. Tailwind + CDK is kept.
- 2026-10-21 — **Saving recipes** (#38). `RecipeApi` (`data-access`) holds the commands (`create` → `POST`, `update` → `PUT`), with `HttpClient` turned into promises by RxJS `firstValueFrom` for the Signal Forms async `action`. It uses Angular 22's `@Service()`, generated by the official schematic: "a modern, ergonomic shorthand for the traditional `@Injectable({ providedIn: 'root' })`" ([guide](https://angular.dev/guide/di/creating-and-using-services)). Its body type `RecipeInput` (models lib) is a write model, separate from the read DTOs. `toRecipeInput` leaves blank ingredient/step lines out and sends empty texts as `null`. After saving, the app navigates to the recipe: resources are created per component, so the detail and list pages fetch fresh data, and there is no cache to reload. A failed save returns `{ kind: 'saveFailed' }` from the action, shown as a banner (root field error); mapping the API's 400 errors onto fields is #40.
- 2026-10-21 — **Tag picker as a Signal Forms custom control** (#39). `TagPicker` (`recipes/ui`) implements `FormValueControl<string[]>`: its only required member is `value = model()`, so `[formField]` binds it like a native input ([custom controls](https://angular.dev/guide/forms/signals/custom-controls), stable since v22). Collapsible category sections (native `<details>`, developer's choice over an overlay search), chips with `aria-pressed`, selected tags listed first with a remove button. The catalog comes from `tagCatalogResource()` (`GET /api/tags`) and keeps the API order.
- 2026-10-22 — **API validation errors shown on their fields** (#40). On a 400 with ProblemDetails `errors`, the submission `action` returns one `{ kind: 'server', message, fieldTree }` per message: `submit()` "applies any submission errors resulting from the action to the field … on the sub-field indicated by the `fieldTree` property" (`submit` API docs, [form submission guide](https://angular.dev/guide/forms/signals/form-submission)). `toServerErrors` (`recipe-form.ts`) maps the C# paths (`Title`, `Ingredients[0].Name`, `Steps[1]`, `Tags[0]`) to fields; indexes are shifted back because the request has no blank lines. Unknown paths stay on the root field and are shown in the banner with their message. A server error stays until its field changes, and the form can't be submitted while it is there. Messages are the API's English ones until backend localization (#45). The client rules stay as the first line; the API remains the source of truth (e.g. a whitespace-only title passes `required` but not `[Required]`).
- 2026-10-23 — **Delete with a CDK Dialog confirmation** (#41). `@angular/cdk` installed at `~22.1.0`, aligned with Angular (its `ng add` schematic only adds the dependency, with a tilde). The CDK [dialog docs](https://github.com/angular/components/blob/main/src/cdk/dialog/dialog.md) require its structural styles without Material: `@import '@angular/cdk/overlay-prebuilt.css'` in `styles.css`. `Confirmation.ask()` (`shared/ui`, reusable for #42) opens `ConfirmDialog` (Tailwind-styled through its host classes) and resolves to `true` only on confirm; Escape and backdrop click cancel. Accessibility from the docs: `role: 'alertdialog'`, `ariaLabelledBy`/`ariaDescribedBy` on the title and message, focus goes to the first tabbable element (Cancel is first, so Enter doesn't delete) and returns to the Delete button on close; `aria-modal` stays off, as the CDK marks outside content `aria-hidden` instead. `RecipeApi.delete` → `DELETE /api/recipes/{id}`; on success, or on a 404 (already deleted, the outcome the user wanted), the app navigates to the list; other errors show a banner. Angular Material was considered again and declined: the developer doesn't want the Material Design look, and the CDK already gives the hard parts (a11y, focus, overlay).
- 2026-10-23 — **Unsaved changes guard** (#42). Functional `CanDeactivateFn` generated with `@schematics/angular:guard` (Nx has no guard generator), as in the [route guards guide](https://angular.dev/guide/routing/route-guards#candeactivate), on the new and edit routes. It returns the `Confirmation.ask()` promise ("Router uses the first emitted value"). `RecipeEdit.hasUnsavedChanges` compares the model with its starting value as API bodies (`toRecipeInput`), so blank lines don't count; a `saved` flag lets the post-save navigation through. The guard only covers navigation inside the app: closing or reloading the tab uses `beforeunload`, added only while there are unsaved changes and removed after, as [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) recommends (bfcache); the browser shows its own generic message there.
- 2026-10-23 — **Home-made toasts** (#43, developer's choice over a library). Checked on npm: `ngx-toastr` only declares Angular `^21`, `ngx-sonner` hasn't been published since March 2025, `@ngxpert/hot-toast` supports Angular 22 but adds `@ngneat/overview` and its own look. The need is small (a confirmation after save and delete), so `Toaster` (`shared/ui`, a signal of messages removed after 5 s) + `ToastList`, placed once in the app layout. `ToastList` is the live region, always rendered: [`role="status"`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role) (polite, never takes focus), with `aria-atomic="false"` instead of the role's implicit `true` so only the new toast is read. Callers pass translated text, like `Confirmation`. `@ngxpert/hot-toast` is the library to reconsider if richer toasts are needed (actions, promises).
- 2026-10-23 — **Global HTTP error interceptor tells the cause, screens tell what failed** (#44, developer's choice). Every screen already handles its errors (banner + Retry, 400 → fields, 404 → not found), so a toast for every error would duplicate them. `httpErrorInterceptor` (functional, generated with `@schematics/angular:interceptor`, in the app because it wires app-wide UI) only toasts the cause on `/api/` calls: **API unreachable** for status 0 (network error or timeout, per the [request failure docs](https://angular.dev/guide/http/making-requests#handling-request-failure)) and 502–504 (a proxy couldn't reach the API; the Vite dev server proxy answers 502 when the API is down, checked in its source), **server error** for other 5xx. 4xx are left to the screens. The error is passed on unchanged (`tap({ error })`), so resources and `try/catch` still see it. `Toaster.show()` now ignores a message that is already shown, so several failing requests give one toast.
- 2026-10-24 — **API localization in two steps** (#45, developer's choice). The `Microsoft.Extensions.Validation` pipeline that localizes DataAnnotations messages and display names only exists from .NET 11 ([docs](https://learn.microsoft.com/aspnet/core/fundamentals/validation#localize-validation-messages), `>= aspnetcore-11.0`); on .NET 10 every attribute would need `ErrorMessageResourceType`/`ErrorMessageResourceName`, code to throw away a month later (.NET 11 ships on November 10, 2026, STS supported 24 months, about as long as .NET 10 LTS). **Step 1** (now): `AddLocalization` (`ResourcesPath = "Resources"`) and `UseRequestLocalization` with `en` (default) and `fr`, configured as in the [official sample](https://learn.microsoft.com/aspnet/core/fundamentals/localization/select-language-culture) and placed first in the pipeline; the culture comes from `Accept-Language`, which the frontend already sends (#27), `fr-FR` falls back to `fr`. Our own messages (empty step, step too long, unknown tag) go through `IStringLocalizer<RecipeInput>`, with the English text as key ("If the localized value … isn't found, then the indexer key is returned", [docs](https://learn.microsoft.com/aspnet/core/fundamentals/localization/make-content-localizable)), so only `Resources/Features/Recipes/RecipeInput.fr.resx` exists (path naming, [resource file naming](https://learn.microsoft.com/aspnet/core/fundamentals/localization/provide-resources#resource-file-naming)). `IValidatableObject.Validate` gets the localizer from `ValidationContext` (it carries the request services). Edit `.resx` files with the ResX Viewer and Editor extension the docs mention. **Step 2**: #132, upgrade to .NET 11, then the attribute messages.
- 2026-10-24 — **Dark themes chosen by the user instead of dark mode** (#112, developer's choice from her theme artifact). Bordeaux brand color in every theme; backgrounds Cave à vin (default) / Sous-bois / Nuit bleue (`data-theme` on `<html>`), accents Citron (default) / Safran / Menthe / Glacier (`data-accent`), picked separately (picker: #47, favicon: #134). Tokens are Tailwind [theme variables](https://tailwindcss.com/docs/theme) in `@theme` (`bg-canvas`, `text-fg-muted`, `bg-primary`, `border-line-strong`…); the generated utilities reference the CSS variables, so overriding them under `[data-theme]` / `[data-accent]` (in `@layer base`) reskins the app without per-theme classes. The default palette is removed (`--color-*: initial`) so no raw color can slip back in. `color-scheme: dark` for native controls. Contrast checked for every combination: text ≥ 6:1 (AA asks 4.5:1); `line` (≈1.5:1) is for decorative separators only, inputs use `line-strong`, computed per background to reach 3:1 (WCAG 1.4.11); focus ring in the accent color (`:focus-visible`). Repeated buttons and error banners became `@layer components` classes (`.btn-primary`, `.btn-accent`, `.btn-ghost`, `.btn-danger`, `.alert-error`), like `.form-control`; in Tailwind v4 `@apply` only takes utilities, so the shared button base is one combined selector. Fonts self-hosted with [Fontsource](https://fontsource.org/docs/getting-started/install) (no request to Google): Young Serif (headings, single weight, so headings are `font-normal`) and Figtree Variable (text). They are imported in `styles.css`: the Fontsource Angular guide imports them from `main.ts`, which Angular's esbuild builder rejects (no loader for font files imported from TypeScript); from the stylesheet, Angular copies the font files to `media/` and rewrites their URLs. On 2026-10-25, five two-tone backgrounds from the developer's second artifact were added (#144): Bistrot, Velours, Jardin d'hiver, Terroir, Prune & sauge, where the background, the header & cards and the fields use different hues; same contrast checks, all passing (`line-strong` ≥ 3.9:1). Picker swatches show background | cards halves so they can be told apart.
- 2026-10-24 — **Theme picker with the CDK Menu** (#47). A « Thème » button in the header opens a [CDK menu](https://github.com/angular/components/blob/main/src/cdk/menu/menu.md) with two `cdkMenuGroup`s of `cdkMenuItemRadio` (background, accent): roles (`menu`, `group`, `menuitemradio` + `aria-checked`), keyboard navigation and focus return come from the CDK; groups are labelled with `aria-label`. `ThemeSettings` (`shared/ui`) holds two signals and an `effect` writes them to `<html data-theme / data-accent>` and `localStorage` (syncing with storage and custom DOM behavior are the use cases the [effects guide](https://angular.dev/guide/signals/effect) gives); stored values are validated against the lists, storage errors are ignored. An inline script in `index.html` applies the stored values before the first paint (Angular boots after the CSS is painted, so the default theme would flash); it doesn't validate, unknown values just match no CSS rule. Each option shows a swatch of its own colors: the themed tokens moved to `@theme inline` reading `--theme-*` variables, so utilities resolve the variable on the element itself ([referencing other variables](https://tailwindcss.com/docs/theme#referencing-other-variables)) and an element with `data-theme` shows that theme.
- 2026-10-24 — **Favicon « Marmite »** (#134, developer's choice). `public/favicon.svg` is the source (bordeaux tile, Citron steam: favicons are cached by browsers, so it doesn't follow the chosen accent). Following [MDN `rel="icon"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel#icon) ("the browser uses their `media`, `type`, and `sizes` attributes … If several icons are equally appropriate, the last one is used … if … an unsupported format, the browser proceeds to the next"), `index.html` lists `favicon.ico` (16 + 32 px fallback, replacing Angular's logo) then `favicon.svg`, plus `apple-touch-icon.png` (180 px, square: iOS ignores `rel="icon"` and rounds the corners itself). The PNG/ICO files were rendered from the SVG with headless Chrome (ICO with PNG-compressed images); regenerate them if the SVG changes. The header logo is the same drawing inline, colored with theme utilities (`fill-primary`, `stroke-accent`), so its steam follows the accent.
- 2026-10-25 — **Tag chips colored by category** (#138, colors chosen by the developer). The recipe queries now return tags as `{ key, category }` (`ListTags.TagSummary`, the same JSON shape as `GET /api/tags`) instead of keys: the read model carries what the screen shows, in one request, rather than every page loading the catalog too. The camelCase category name is computed in memory after the SQL query (it can't be translated to SQL). The write model (`RecipeInput.tags`) still takes keys. One fixed color per category (`--color-tag-*`, constant across themes like the brand), checked against the text color of the 8 backgrounds (≥ 4.5:1; the artifact's green was darkened from `#4f772d` to `#4d752c` to pass); seasons use an accent tint. `data-category` sets `--tag-color`, used by `.tag-chip` and the legend `.tag-dot`. Color isn't the only cue (WCAG 1.4.1): each chip starts with a visually hidden « Catégorie : » for screen readers, and the tag picker groups show the legend.
- 2026-10-26 — **A recipe's tags grouped by category** (#164, developer's request). The recipe queries sorted tags alphabetically by key, which mixed the categories; they now follow the catalog order, which is grouped by category (dish type, diet, main ingredient, cooking method, season, occasion, cuisine, practical), with `TagCatalog.Position(key)` shared with `GET /api/tags`. The sort is done in memory after the query: the category is stored as text (`HasConversion<string>`), so SQL would sort it alphabetically. The tag picker lists the selected tags in the same order. Tests use tags whose alphabetical and category orders differ, and a mutation check (alphabetical sort put back) makes them fail.
- 2026-10-26 — **Shopping list model** (#139). `ShoppingList` (name, dates) and `ShoppingListItem` (name, optional quantity and unit, checked, position, optional `SourceRecipeId`). Items are **their own table**, unlike recipe ingredients (a JSON column): they are checked one at a time in the store, so an update touches one row instead of rewriting the whole list. An item added from a recipe is a copy (name, quantity, unit), so editing the recipe doesn't change the list. Deleting a list cascades to its items; deleting a recipe sets the items' `SourceRecipeId` to null: the default for an optional relationship, `ClientSetNull`, only fixes loaded entities, and recipes are deleted with `ExecuteDeleteAsync`, which the [cascade delete docs](https://learn.microsoft.com/ef/core/saving/cascade-delete) list as a `DbUpdateException` without a database-side `SetNull` (confirmed by a mutation check: the API answers 500). Table named `ShoppingListItems` explicitly (without a `DbSet`, EF uses the class name). The migration was generated with `--configuration Release`, so the running API's `bin/Debug` build stays untouched. SQLite stores `decimal` as text: don't sort or sum quantities in SQL. A demo list is seeded in development, independently of the recipes.
- 2026-10-26 — **Shopping list API** (#140). Same style as the recipes (one file per use case, `TypedResults`, built-in validation, write models without id, dates or position). Security: ids only come from the route; an item is only reached through its own list (the list is loaded with that one item via a filtered `Include`), so another list's URL answers 404 instead of reaching it, the check that becomes ownership with per-user data (#53); a mutation looking items up by id only makes the test fail. Adding a recipe: the client sends a recipe id and optional servings, **the server copies the ingredients** (quantities scaled and rounded to 2 decimals when both servings are known), so a client can't forge items or links; an unknown recipe is a localized 400 on `RecipeId`. Checking an item is a `PUT` of the whole item, last write wins per item (single user for now). Items added by two requests at the same time could share a position: harmless, positions only order the list. The item creation returns `201` without `Location` (an item has no endpoint of its own). 50 integration tests.
- 2026-10-26 — **Shopping list pages** (#141). New Nx scope `shopping` (`libs/web/shopping/{feature,data-access,ui,models}`, generated like the recipes libs, `scope:shopping` may only import itself and `scope:shared`). « Courses » in the navigation: `/shopping` lists the lists (create with Signal Forms and `reset()` after saving, inline rename, delete after a confirmation) and `/shopping/:id` is made for the store: « À acheter » then « Dans le panier », big checkbox rows (`lib-shopping-item`, presentational, in `shopping/ui`), source recipe link, inline edit, clear the checked items after a confirmation. **Optimistic updates** for checking and removing: the `httpResource` is a `WritableResource`, so `list.update(...)` changes the screen at once and the request follows; on failure the list is reloaded from the server and the #44 toast says why (tested with a request held 1.5 s: checked at 100 ms; with a failing server: put back). In a template, `item().quantity !== null` doesn't narrow the next `item()` call: `@let` gives a variable that does.
- 2026-10-27 — **No « New recipe » in the navigation** (#170, developer's request). The button on the recipes page is enough. The header keeps one link per area (« Recettes », « Courses »), and each stays active on all its pages: `routerLinkActive` without `exact` matches the link's URL as a prefix of the current one, so « Recettes » is also active on a recipe's new, edit and cook pages. The README screenshots still show the old link until they are retaken.
- 2026-10-27 — **Retry after a server error** (#173). An error returned by a Signal Forms submission action is stored as a submission error: the errors are a `linkedSignal` of the field's value, so they stay until that value changes, and `submit()` doesn't run the action of an invalid form. Right for a 400 on a field (the same value would be refused again), wrong for a 500 or a network failure, where a plain re-click should try again. So every form (recipe, create and rename a list, add and edit an item, add a recipe to a list) returns only the API's field errors from its action and keeps any other failure in its own signal, reset at the start of each submission, which shows the banner. The inline forms (rename a list, edit an item) had no banner at all, only the #44 toast: they have one now. Tested in the browser with a faked 500 then a plain re-click (the request is sent again and succeeds) and a faked 400 on Name (under the field, cleared by a change).
- 2026-10-27 — **PWA: installable, readable offline** (#58, scope chosen by the developer: creating and editing stay online). Set up with the official schematic, run through Nx: `nx g @angular/pwa:ng-add --project=web`, after `npm install --no-save @angular/pwa` (its `ng-add` config says not to save it; the [getting started guide](https://angular.dev/ecosystem/service-workers/getting-started) uses `ng add`). It enabled the service worker in the production build, registered it (`provideServiceWorker`, production only, `registerWhenStable:30000`), and added the manifest and `ngsw-config.json`; the empty root `project.json` it also created was removed. Manifest: default theme colors; « Marmite » icons in 192 and 512 px (the two sizes [Chromium requires](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)), as `any` and as `maskable` with the drawing inside the safe zone circle of radius 40% ([W3C manifest spec](https://w3c.github.io/manifest/#icon-masks)). Caching ([configuration guide](https://angular.dev/ecosystem/service-workers/config)): the app shell and both translation files are prefetched; API reads (`/api/**`, GET only) use the **freshness** strategy, network first and the cache only offline or after 3 s, because the data can be edited (30 days, 300 responses). This assumes the API is served from the app's origin under `/api`, as through the dev proxy. Offline: a banner says what can still be read; it relies on `navigator.onLine`, which [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) calls a hint, so nothing is disabled; failed requests get an offline toast (page not saved on this device yet, change that can't be saved). New version: `SwUpdate` `VERSION_READY` and `unrecoverable` ([communications guide](https://angular.dev/ecosystem/service-workers/communications)) show a banner with « Recharger », not a toast (same WCAG 2.2.1 reason as #142); the app never reloads by itself. Tested on a production build served with `/api` relayed: install, then both servers stopped (shell, viewed recipe and list from the cache, unviewed recipe and a write → offline toasts), then a new build (banner, reload → new version). **Test tooling:** headless Chrome 155 on the development machine fails every `Cache.put` (`InvalidAccessError: Entry already exists`, even on a new cache and a new profile), which puts the Angular service worker in `SAFE_MODE`; headless Edge 156 passes, so service worker tests use Edge. When signing in arrives (#53), the cached API responses must be cleared on sign out.
- 2026-10-27 — **Missing translation keys** (#48), with the Transloco v8 tools named in the issue. `nx run web:i18n-find` runs the [Keys Manager](https://jsverse.gitbook.io/transloco/docs/docs-v8/developer-tools/keys-manager-tkm) `find` command (exit code 1 when the code uses a key the files don't have) after `i18n-validate`, the [Validator](https://jsverse.gitbook.io/transloco/docs/docs-v8/developer-tools/validator) (valid JSON, no duplicate key: `JSON.parse` would silently keep the last one). One root `transloco.config.ts` lists the folders to scan (`apps/web/src`, `libs/web`) instead of `--project`, which would only scan the app's own source root. Keys built at runtime are named for the tool, as its [extractor docs](https://jsverse.gitbook.io/transloco/docs/docs-v8/developer-tools/keys-manager-tkm/keys-extractor) describe: `marker()` around the route titles (an identity function, nothing added to the bundle), `<!-- t(...) -->` comments for the form errors, themes and accents, and one literal `translate()` per branch for the offline toasts. The tag and tag category keys stay « extra keys » for the tool: they come from the API's catalog, and listing ~115 keys in a comment would duplicate it. So `--emit-error-on-extra-keys` is off, and a spec (`translation-files.spec.ts`) checks what the tool can't: both files have the same keys, the same `{{params}}` per key, and no empty value. Each check was tried on a deliberate mistake (duplicate key, unknown key in a template, a key in English only, a renamed param).
- 2026-10-27 — **Shopping items on a phone** (#180). On a phone, an item that came from a recipe used to wrap: the « from <recipe> » link didn't fit next to the name, so it took the edit and remove buttons to a second line. Below the `sm` breakpoint (640 px) the link now goes under the name, aligned with it, and the buttons stay at the right of the first line; from `sm` up the row is unchanged (name, link, buttons on one line). The link is 24 px high, the minimum of [WCAG 2.5.8 Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) for a target right next to another one (the label), and long names wrap (`wrap-break-word`) instead of pushing the buttons out. Checked at 320, 390, 640 and 1280 px (buttons on the first line, no horizontal scroll, tapping the name still checks the item, the link opens the recipe); the two phone screenshots of a list are retaken.
- 2026-10-29 — **CI with GitHub Actions** (#51). `.github/workflows/ci.yml` was generated with `nx g @nx/workspace:ci-workflow --ci=github`, then adjusted. Nx Cloud is not used: the generated `nx fix-ci` and `nx start-nx-agents` lines and `.nx/ci-config.yaml` are removed. The branch is `main`, not the `master` the generator guessed. On every pull request and every push to `main`, one Ubuntu job installs Node from `.nvmrc` (npm cache) and the .NET SDK from `global.json`, then runs `npm ci` and `dotnet restore RecipEBook.slnx`, because the [@nx/dotnet](https://nx.dev/docs/technologies/dotnet/introduction) build targets run with `--no-restore`. After that it runs `nx format:check --all` (without `--all`, only the changed files are checked) and `nx affected -t lint test build i18n-find`. [nrwl/nx-set-shas](https://github.com/nrwl/nx-set-shas) gives `affected` its base: the last commit of `main` with a successful run. The generator also added the workflow file to `sharedGlobals`, so a change to the CI affects every project. Security ([GitHub's secure use guide](https://docs.github.com/en/actions/reference/security/secure-use)): the token only gets `contents: read` and `actions: read` (nx-set-shas reads the past runs), and the workflow has no secrets. The actions are pinned to a full commit SHA, with the version in a comment, because a tag can be moved to other code. A new push to a pull request cancels its run still in progress.
- 2026-10-30 — **Initial bundle back under its budget** (#179).
  - **Before:** 538.68 kB (warning at 500 kB).
  - **Cause:** a production build with `statsJson` writes the esbuild metafile (`dist/apps/web/stats.json`, readable with the [esbuild analyzer](https://esbuild.github.io/analyze/)). It showed ~75 kB of `@angular/forms` and the CDK Dialog in `main`, although only lazy pages use them. The app shell imports three things from `@recip-e-book/web-shared-ui`: the theme picker, the toast list and the toaster. Its barrel (`index.ts`) also re-exports the form field helpers and the confirmation dialog, and esbuild keeps a module whose exports are unused unless it is sure the module has no side effects: "esbuild only considers code removable as dead code if it can be sure that there are no hidden side effects" ([tree shaking](https://esbuild.github.io/api/#tree-shaking)). An Angular component defines itself in static fields, so the whole barrel ended up in `main`.
  - **Fix:** `libs/web/shared/ui/package.json` holds `"sideEffects": false`, a Webpack convention that esbuild "respects for any imported file". The lib's files only declare classes, functions and constants (checked), so esbuild can drop the unused ones. The form helpers and the dialog moved to a lazy chunk.
  - **After:** 457.94 kB (118 kB transferred instead of 136 kB). Marking every web lib the same way only saved 1 kB more, so only `shared/ui` is marked. A module with a real top-level side effect (code run on import) must not be added to this lib.
  - **Checked** on a production build: theme menu, recipe form, delete confirmation.
  - **Still to do:** the recipes page still downloads that chunk on a first visit, because the recipes routes import every page statically (done in #187).
- 2026-10-30 — **One lazy chunk per page** (#187).
  - **Before:** `loadChildren` loaded each feature as one chunk, so a first visit to `/recipes` also downloaded the form, cooking mode and the 83 kB forms/dialog chunk: 129 kB of lazy code.
  - **Fix:** every recipes and shopping route uses `loadComponent`, which lazily loads "the JavaScript for a component at the point at which that route would become active" ([route loading strategies](https://angular.dev/guide/routing/loading-strategies#lazily-loaded-components-and-routes)). The routes file must then not import a page as a value. `unsavedChangesGuard` imported `RecipeEdit` and the confirmation dialog, so the question moved into the page (`RecipeEdit.canLeave()`), and the guard imports `RecipeEdit` as a type only (`import type`, removed from the JavaScript).
  - **After:** a first visit to `/recipes` loads 10 kB of lazy code instead of 129 kB (5 kB instead of 32 kB transferred). The forms/dialog chunk now comes with the pages that use it: detail, edit and both shopping pages. The initial total goes from 462.65 to 463.68 kB (118.78 → 118.91 kB transferred). Before the landing page, the same change cost 3.5 kB: comparing the esbuild metafiles, some Angular core and router code moved into `main`, and the landing page, already loaded with `loadComponent`, had brought most of it.
  - **Checked** on a production build: `/recipes` loads only the list's chunks, and leaving the form with changes still asks (Escape stays, « Quitter » leaves).
- 2026-10-31 — **Loading skeletons** (#192, look chosen by the developer: empty animated cards, no flicker on a fast answer).
  - **What:** the six pages that load data (recipes, a recipe, cooking mode, the edit form, the shopping lists, a list) show empty cards and blocks in the shape of their content instead of « Chargement… ». `.skeleton` (in `styles.css`, next to `.btn-*` and `.tag-chip`) is one block that pulses (`motion-safe:animate-pulse`, so nothing moves with `prefers-reduced-motion`). `lib-recipe-card-skeleton` (`recipes/ui`) and `lib-shopping-item-skeleton` (`shopping/ui`) live next to the real card and row and reuse their frame, so the content takes their place without a jump.
  - **No flicker:** `delayedLoading()` (`shared/util`) turns "waiting for data" into "show the skeleton": nothing for the first 300 ms, so a fast answer never shows it, then at least 500 ms once shown, so it can't appear and vanish in a flash. Measured with Chrome's network throttling, on all six pages: no skeleton when the API answers in 10 to 140 ms; with a 460 ms answer, it shows at ~305 ms and stays until ~820 ms; with 1.5 s, it shows at ~305 ms and gives way to the content in the same frame as the answer.
  - **First load only:** a page waits only when its resource is loading **and** has no value yet. A `reload()` after a write keeps the content on screen, as the shopping list already did for its optimistic updates.
  - **Accessibility:** the skeleton is `aria-hidden`, a « Chargement… » text stays for screen readers only (`sr-only`), and the region gets `aria-busy="true"` during the first load only, "to inform the assistive technology that it should wait until the modifications or changes are complete" ([MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy)). It is not set on background reloads, so checking items off in a store doesn't mark the whole list busy.
  - **Not unit tested:** the libs have no test target yet (#49). The timing was checked in the browser instead.
- 2026-10-31 — **Pagination** (#191, « Charger plus » also triggered by scrolling, chosen by the developer).
  - **API:** `GET /api/recipes` and `GET /api/shopping-lists` return `{ items, nextCursor }`. **Keyset pagination**, which the [EF Core pagination guide](https://learn.microsoft.com/en-us/ef/core/querying/pagination) recommends over `Skip`/`Take` (with offsets, "the database must still process the first 20 entries", and rows added between two requests shift the pages): ordered by `UpdatedAt` then `Id`, both descending, because "always make sure that your ordering is fully unique", and the next page is the rows after the cursor (`UpdatedAt < x || (UpdatedAt == x && Id < y)`, the guide's "multiple pagination keys" form). The cursor is opaque to clients (base64url of the two keys). A composite index on `(UpdatedAt, Id)` per table matches the order (migration `PagingIndexes`). `Common/Paging.cs` holds what both lists share: `PageRequest` (checks `limit` and `cursor`), `PageCursor`, `Page<T>`.
  - **Server-side guards:** `limit` is 20 by default and capped at 50, so a client can't ask for every row at once; a malformed cursor (not base64url, not two keys, a date past `DateTime.MaxValue`) is a `400` with an `errors` entry, never a server error. Both messages are translated (`Resources/Common/PageRequest.fr.resx`). Checked in the handler rather than with `[Range]` on the query parameter: the docs read didn't confirm that .NET 10 validation covers query parameters.
  - **Tests:** following `nextCursor` to the end returns every row once and in order, including three rows with the same `UpdatedAt` (only the `Id` orders them); filters still apply on later pages; the default page size; out-of-range limits and malformed cursors (English and French).
  - **Frontend:** `pagedResource()` (`shared/util`) keeps the first page as an `httpResource` (it reloads with the filters and after a write) and appends the next ones with `loadMore()`; a page that arrives after the list was reloaded is dropped. `lib-load-more` (`shared/ui`) is a « Charger plus » button that also loads by itself when it comes within 300 px of the viewport (`IntersectionObserver`); it pauses while loading and after a failure (the button retries, no request loop). After a click, focus moves to the first new item, so keyboard users carry on from there; tabbing to the button scrolls it into view and loads, so that counts as a click too.
  - **Trap found in the browser:** on resume after a load, the directive first reused its last "near the viewport" state, from before the new items pushed it down, and loaded a second page at once. It now observes the element again on resume, and `observe()` reports where it is now: one page per scroll.
  - **The add-to-list dialog** shows the 50 most recently updated lists (the API maximum), the likely targets, without « Charger plus ».
  - **Checked** in the browser on a demo database with 46 recipes and 27 lists: 20 cards then one page per scroll, search and tag filters, a blocked next page (message, a single request, the button retries), phone width, keyboard focus on the first new card, 28 choices in the dialog.
- 2026-11-03 — **Frontend unit tests in the libs** (#49). Until now only the app had a `test` target; the libs were generated without a test runner (#24).
  - **Setup:** each lib with specs gets a `test` target with Angular's own `@angular/build:unit-test` builder (Vitest, jsdom), the one the app already uses, and a `tsconfig.spec.json`. Nx's `vitest-angular` runner uses that builder but, per the `@nx/angular:library` schema, "requires Angular v21+ and a buildable/publishable library"; ours aren't buildable, and the alternative it offers, `vitest-analog`, adds AnalogJS and a second test stack. So the lib targets use the builder's documented `buildTarget` option ("the build target to use for the unit test build") pointed at `web:build:development`; `include` stays relative to the lib, so each target runs only its own specs. One test stack, per-lib targets for `nx affected`, cached like the app's.
  - **What is tested** (39 tests): `delayedLoading` (fake timers: nothing before 300 ms, at least 500 ms once shown), `pagedResource` (`HttpTestingController`: cursor, start over on new filters, a late page dropped, retry after a failure), `DurationPipe`, `Toaster`, `ThemeSettings` (storage, unknown values, `<html>` attributes), `lib-load-more` (focus on the first new item after a click, not after a failure), the initial language and the `Accept-Language` interceptor, `splitDurations` (French and English, ranges, « 4 hamburgers »), the recipe form helpers (blank lines left out, API errors placed under the right field when blank lines shift the indexes, conditional ingredient name) and the item form helpers.
  - **Each test can fail:** four deliberate bugs (no minimum duration, a late page kept, no focus move, raw indexes for API errors) each made the matching test fail; the code was then restored.
  - **Adding specs to another lib:** copy a `test` target and `tsconfig.spec.json` from `shared/util` and add the reference in its `tsconfig.json`; a target without spec files fails (the builder stops with "No tests found matching the following patterns").
- 2026-11-04 — **TypeScript types generated from the OpenAPI document** (#50, `openapi-typescript` as planned in §3).
  - **The document:** `Microsoft.Extensions.ApiDescription.Server` "automatically generates the Open API documents associated with the app during build" ([docs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/aspnetcore-openapi?view=aspnetcore-10.0)); `OpenApiDocumentsDirectory` writes it to `apps/api/openapi/RecipEBook.Api.json`, committed so that API contract changes show up in pull requests. The generation runs `Program.cs` "with a mock server implementation", without the connection string: as the docs advise, `Program.cs` checks for the `GetDocument.Insider` entry assembly and then registers the `DbContext` with an in-memory SQLite connection that is never opened (unregistered, the handlers' `AppDbContext` parameter would be documented as a request body).
  - **Numbers are numbers:** the web JSON defaults include `NumberHandling = AllowReadingFromString` ([System.Text.Json](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/configure-options#web-defaults-for-jsonserializeroptions)), so the document typed every integer as integer or string (`number | string` in TypeScript). `ConfigureHttpJsonOptions` sets it to `Strict`: `"servings": "4"` is now a 400. That test showed a 500 in Development: there, invalid requests throw (`RouteHandlerOptions.ThrowOnBadRequest` "defaults to IsDevelopment"), and the exception handler answered 500. Its `StatusCodeSelector` ([error handling](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling?view=aspnetcore-10.0#exception-handler-lambda)) now keeps a `BadHttpRequestException`'s own status code.
  - **The types:** `libs/web/shared/api-types` (`type:util`, `scope:shared`) holds `src/lib/api.ts`, written by `nx run web-shared-api-types:generate` (`openapi-typescript <document> -o …`, cached on the document). The models libs keep their names (`RecipeSummary`, `ShoppingListItem`…) as aliases of `components['schemas'][…]`, so nothing else changes; write models are a bit looser than the hand-written ones (optional fields the API also accepts missing). Generated files are left out of Prettier.
  - **In CI:** `check-generated` builds the API (rewriting the document), runs `openapi-typescript --check`, then `git diff --exit-code -- apps/api/openapi` fails if the committed document is out of date. Checked locally: the target passes, and fails on an edited `api.ts`.
  - **TypeScript 6:** `openapi-typescript` 7.13, the latest, declares `typescript ^5.x` as a peer dependency; the project uses 6.0. Developer's choice: keep the planned tool with an npm `overrides` entry that gives it the project's TypeScript (it generates the same types; checked), version pinned so a minor update can't change the output. To remove once it declares TypeScript 6.
  - **After an API change:** build the API (the document is rewritten), run `nx run web-shared-api-types:generate`, commit both.
- 2026-11-06 — **Accounts API** (#197, part 1 of #53; developer's choices: ASP.NET Core Identity with cookies, registration behind a setting, no email at first).
  - **Why Identity and cookies:** "For apps that don't share logins with other apps, the simplest way to quickly secure an app is to use the built-in ASP.NET Core Identity provider", and "Cookies are preferred over tokens for both security and simplicity" ([choose a solution](https://learn.microsoft.com/en-us/aspnet/core/security/how-to-choose-identity-solution?view=aspnetcore-10.0)); "the browser automatically handles them without exposing them to JavaScript" ([Identity for SPAs](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity-api-authorization?view=aspnetcore-10.0)).
  - **If the database moves to MongoDB (#91):** Identity's stores are replaceable ("you can replace the persistence mechanism without changing your application code", [custom storage](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity-custom-storage-providers?view=aspnetcore-10.0)), but no official MongoDB store was found: a community package or our own `IUserStore`. The larger cost would be the API's queries, not the accounts.
  - **Own endpoints rather than `MapIdentityApi`:** four small endpoints on `UserManager` and `SignInManager`, in the API's style (one file per use case, translated messages), so nothing unused is exposed: `MapIdentityApi` also adds tokens, `/refresh`, `/forgotPassword` and `/manage/*`, and its `/register` couldn't follow the registration setting. `IdentityUserContext` holds the account tables, without roles.
  - **Registration setting:** `Accounts:RegistrationOpen`, closed when missing, so a deployment is closed unless told otherwise; on in `appsettings.Development.json`. The API refuses with a 403, whatever the page shows. In production: open it, create the accounts, close it.
  - **Passwords:** hashed by Identity. The defaults (6 characters with an uppercase letter, a digit and a symbol) are replaced by [OWASP's advice](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html): "If MFA is not enabled passwords shorter than 15 characters are considered to be weak", and "no composition rules". At most 128 characters, so very long ones don't reach the hash function.
  - **Sign in:** one answer for an unknown email, a wrong password and a locked account (OWASP), so it doesn't reveal who has an account. `lockoutOnFailure: true`: 5 failures lock the account for 5 minutes (Identity's defaults). Rate limiting per IP came after the deployment, which sets up the proxy (#213).
  - **Cookie:** `HttpOnly`, `Secure`, `SameSite=Lax`, persistent, so an installed PWA stays signed in.
  - **CSRF:** a browser sends the cookie by itself, so a write must also prove it comes from the app. `GET /session` writes a token in `XSRF-TOKEN`, which [Angular's HttpClient](https://angular.dev/best-practices/security#httpclient-xsrf-csrf-security) copies to the `X-XSRF-TOKEN` header on writes. Minimal APIs only check it by themselves for form data, so an endpoint filter calls `IAntiforgery.IsRequestValidAsync`. The token contains the user, so the app reads `/session` again after signing in or out. Only `/api/auth` for now: the rest of the API follows in #199, once the app reads the token (#198).
  - **Checked:** 20 integration tests, with clients that behave like a browser (HTTPS, cookies, the header). Three deliberate bugs (no lockout, no antiforgery, registration always open) each made the matching tests fail. In Chrome through the dev server's proxy: the `Secure` cookies work on `http://localhost`, the token cookie is readable and the authentication cookie isn't.
- 2026-11-06 — **Accounts pages** (#198, part 2 of #53).
  - **Libs:** `accounts/feature` (`/account/sign-in`, `/account/sign-up`, one lazy chunk each) and `accounts/data-access`, new scope `scope:accounts`. The header's `app-account-menu` and the landing page live in the app shell.
  - **`AccountSession`:** reads `GET /api/auth/session` when the app starts, without blocking it, and again after signing in, up or out, because the antiforgery token depends on the user. Three states: signed in, visitor, or unknown (no answer, offline), when the header shows neither. This failure gets no toast: the app must stay usable offline. Angular's HttpClient sends the `XSRF-TOKEN` cookie as a header by itself ([XSRF](https://angular.dev/best-practices/security#httpclient-xsrf-csrf-security)). If a write is refused for its token, say after a session expired, the token is renewed and the write retried once.
  - **Pages:** Signal Forms mirroring the API's rules; the minimum length only applies when creating an account, since an existing password is for the server to judge. `autocomplete` is `email`, `current-password` and `new-password`, for password managers. A closed registration replaces the form with a message, and the API refuses anyway.
  - **Landing page:** its links now lead to sign in, and to sign up while registration is open. `visitorOnlyGuard` (a `CanActivateFn` returning a `UrlTree`, as the [guards guide](https://angular.dev/guide/routing/route-guards) advises) sends someone signed in from the landing and account pages to the recipes. Recipes and lists stay reachable without signing in until #199.
  - **Service worker:** the session bypasses it with `ngsw-bypass` ([docs](https://angular.dev/ecosystem/service-workers/devops#bypassing-the-service-worker)): an old answer could say someone is signed in after they signed out. A data group can't exclude `/api/auth`: "Negative glob patterns are not supported" ([config](https://angular.dev/ecosystem/service-workers/config)). Signing in, up or out removes the cached API responses, by URL rather than by cache, since the names of its caches aren't Angular's API.
  - **Checked** on a production build served statically, in headless Edge, with the service worker in its normal state. Real offline, both servers stopped: signed in, a read answers 200 from the cache (the control); after signing out, the entries are gone and it answers 504. Also: sign up, sign out, wrong then right password, both languages, 390 and 1280 px (a long email no longer overflows: hidden below `sm`), the keyboard reaches every field and link. 23 new unit tests, and two deliberate bugs (no cache clearing, no retry) each made a test fail.
  - **A trap in testing:** `nx serve --configuration=production` leaves the service worker degraded ("Hash mismatch": the dev server changes the files), so nothing gets cached, and CDP's offline emulation doesn't reach the service worker's own requests. Both made a first test pass without proving anything.
- 2026-11-08 — **Each user owns their recipes and shopping lists** (#199, closes #53).
  - **Data:** `Recipe` and `ShoppingList` get an `OwnerId`, the Identity user id. The domain doesn't know Identity: the foreign key (cascade delete) is only in the EF configuration, so changing database later (#91) stays contained. The paging indexes become `(OwnerId, UpdatedAt, Id)`. Items are reached through their list. Tags stay a shared catalog.
  - **Filtering:** an EF Core named query filter on both entities, `OwnerId != null && OwnerId == CurrentUserId`, read from the request (`CurrentUser`, through `IHttpContextAccessor`) at each query. A new endpoint can't forget it, and it fails closed: without a user, nothing is visible, rows without an owner included. Another user's recipe, list or item is a 404, never a 403, so the answer doesn't confirm it exists; adding someone else's recipe to a list gets the same 400 as an unknown recipe. Seeding and tests that read the database directly use `IgnoreQueryFilters()`.
  - **Protection:** every `/api` endpoint except `/api/auth` requires a signed-in user (one route group), every write of the API needs the antiforgery token, and the responses carry `Cache-Control: no-store`, so the browser's HTTP cache doesn't keep personal data. The service worker still caches them for offline reading (checked).
  - **Existing data (developer's choice):** the migration keeps it without an owner, and the first account created takes it. Only the first: once accounts exist, nobody takes what has no owner. The demo seed stays without an owner too, so in Development the first account gets the demo data; no demo account with a known password.
  - **Frontend:** `signedInGuard` on the recipes and shopping routes sends a visitor to sign in with `returnUrl` and back afterwards; offline (unknown session) it lets the page open. `safeReturnUrl` only accepts a path of this app (`//example.com` goes to the recipes): an open redirect would let a link send someone to another site right after signing in. A 401 from the API (session expired, or signed out elsewhere) leads to sign in too. Visitors don't see the « Recettes » and « Courses » links.
  - **The service worker's cache belongs to an account:** it answers from its cache when the network fails or is slow, whoever asks. Clearing it at sign-out wasn't enough: a session that expires, or an app closed without signing out, left the last user's data for the next one. So the app remembers whose data is cached (`localStorage`), and when the session shows someone else or nobody, it empties the cache before the guards let a page read it. Offline (unknown session), the cache stays.
  - **Two bugs found in the browser:** the HTTP error interceptor resolved `AccountSession`, whose own first request goes through that interceptor: a circular dependency, swallowed by the session's `try`/`catch`, so the session was never read and the guards let everyone in. It now resolves it only on a 401, and a test reads the session through the real interceptor. And a test of the tests went wrong: after deliberate bugs, the files were restored with their old modification dates, so MSBuild's incremental build kept the bugged binaries; the code itself was right (the dates were updated, then everything rebuilt).
  - **Checked:** 9 new integration tests (two users on every endpoint, every `/api` endpoint answering 401 without a session, so a new endpoint is checked as well, antiforgery on the API, `no-store`, first account only). Three deliberate bugs (no filter, no sign-in required, every account claiming) each made them fail. In headless Edge, production build served statically, a fresh copy of the demo database: a visitor is sent to sign in, the first account gets the 6 demo recipes and 2 lists, the second sees none and gets « Cette recette n'existe pas » on the first's recipe URL, sign-in returns to the wanted page, an expired session leads to sign in and empties the cache, and offline reading still works.
- 2026-11-08 — **PostgreSQL instead of SQLite** (#91, developer's choice after a comparison). Production needs a real server database before the first deployment, so it was decided now.
  - **Why not MongoDB:** its EF Core provider supports neither migrations, nor foreign keys, nor `Select` projections ([limitations](https://www.mongodb.com/docs/entity-framework/current/limitations/)). Recipe ↔ tag, the cascade from an account to its data, and the read models of 14 endpoint files would all have to be redesigned, and ASP.NET Core Identity has no official MongoDB store.
  - **Why not SQLite in production:** it is fine for "most low to medium traffic websites", but it allows "only one writer at any instant in time" and needs a persistent disk next to a single instance of the API ([sqlite.org](https://www.sqlite.org/whentouse.html)).
  - **PostgreSQL** keeps everything the API uses: Identity, foreign keys, migrations, `ExecuteUpdate`, keyset paging. Npgsql 10 maps the EF 10 JSON complex types to `jsonb` ([release notes](https://www.npgsql.org/efcore/release-notes/10.0.html)).
  - **Search:** `SearchTitle` (#15) stays. PostgreSQL's case-insensitive collations are nondeterministic, and the [Npgsql page](https://www.npgsql.org/efcore/misc/collations-and-case-sensitivity.html) warns that `LIKE` didn't work on such columns; a normalized column works on any database. Checked: « PATES » and « légumes » find their recipes.
  - **Locally, PostgreSQL 18 in Docker** (developer's choice, so development matches production): `compose.yaml` at the root, port published on `127.0.0.1` only, data in a named volume mounted at `/var/lib/postgresql` (the path changed with the 18 image, [Docker Hub](https://hub.docker.com/_/postgres)). The password is in `.env` (git-ignored; `${POSTGRES_PASSWORD:?…}` stops compose without it, [interpolation](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)), and the connection string in the .NET user secrets, read only in Development ([Secret Manager](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets)). No connection string in `appsettings*.json` any more (#60).
  - **Migrations:** the seven SQLite migrations are replaced by one PostgreSQL `InitialCreate`: no database had to be upgraded in place. The UTC value converter (#16) is removed: `timestamp with time zone` is read back as UTC.
  - **Integration tests:** one PostgreSQL container for the whole run ([Testcontainers](https://dotnet.testcontainers.org/modules/postgres/)), and one empty database per test class, created by the real migrations. The factory gives Program.cs the connection string, since CI has no user secrets. All 92 tests passed unchanged, also with the user secrets hidden, as on CI. GitHub's Linux runners have Docker.
  - **The development data** (4 recipes, 2 lists, no account yet: that database was still at the shopping lists migration) was copied by a one-off script, outside the repository: read-only from SQLite, written in one transaction, refused if the target already has data. The schema was created outside Development, so without the demo seed. One trap: SQLite has no decimal type, so EF had written the JSON quantities as strings (`"200.0"`); jsonb gets numbers, or reading a recipe fails. Checked on a throwaway copy through the API: sign-up takes the data, then every recipe and list reads back in full. The old `apps/api/recipebook.db` is no longer read.
- 2026-11-15 — **Hosting: one container on Azure Container Apps, PostgreSQL on Neon** (#60, developer's choice after a comparison).
  - **Why:** Container Apps has a monthly free grant ("The first 180,000 vCPU-seconds, 360,000 GiB-seconds, and 2 million requests per subscription per month are free"), a France Central region, scale to zero, and HTTPS at its ingress ([pricing](https://azure.microsoft.com/en-us/pricing/details/container-apps/), [ingress](https://learn.microsoft.com/en-us/azure/container-apps/ingress-overview)); Azure also fits a .NET portfolio. Fly.io has no free tier any more ([pricing](https://docs.fly.io/about/pricing)). Render's free services sleep after 15 minutes and take about a minute to wake up, and its free PostgreSQL expires after 30 days ([free plan](https://render.com/docs/free)). Neon has a permanent free plan with PostgreSQL 18 in Frankfurt ([regions](https://neon.com/docs/introduction/regions)), and a project per environment fits #183. Trade-off: with no visit for a while, the app scales to zero and the next visit waits for a container to start.
  - **One image, one origin:** the API serves the Angular build from `wwwroot`, so the app and `/api` share an origin, as the service worker (#58) and the `SameSite` cookies expect. `/` is the default document (`UseDefaultFiles`); other app routes fall back to `index.html` ([`MapFallbackToFile`](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.staticfilesendpointroutebuilderextensions.mapfallbacktofile), "the configured server must return `index.html`", [Angular deployment](https://angular.dev/tools/cli/deployment)), except under `/api` (a route constraint), so an unknown API route stays a 404 instead of a page. Every file is revalidated (`no-cache`, with its ETag): `index.html` and `ngsw.json` must never be served stale, or the service worker misses new versions. Without a build in `wwwroot` (development) none of this is registered.
  - **Dockerfile:** three stages from the [ASP.NET Core container guide](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/docker/building-net-docker-images) and [multi-stage builds](https://docs.docker.com/build/building/multi-stage/): the Angular build on `node:24`, `dotnet publish` on `sdk:10.0`, then `aspnet:10.0` only, which listens on 8080 ([port change](https://learn.microsoft.com/en-us/dotnet/core/compatibility/containers/8.0/aspnet-port)) and runs as the non-root `app` user ([app user](https://learn.microsoft.com/en-us/dotnet/core/compatibility/containers/8.0/app-user)). The Node stage copies no `.csproj`, so Nx's .NET plugin finds no project and needs no SDK there. `.dockerignore` keeps `.env`, databases and build output out of the build.
  - **Behind the ingress:** Container Apps ends HTTPS and forwards plain HTTP with `X-Forwarded-Proto` and `X-Forwarded-For`. Without reading them, the request isn't HTTPS for ASP.NET Core and the antiforgery check throws (`SecurePolicy = Always`, seen on the image locally). `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true` in the image turns the forwarded headers middleware on ([proxy and load balancer](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/proxy-load-balancer)); it accepts them from any sender, which is safe because the container is only reachable through the ingress, which overwrites `X-Forwarded-Proto`. HSTS outside Development.
  - **Cookie keys in the database:** the sign-in and antiforgery cookies are protected by Data Protection keys, which "should be maintained" outside a container's lifetime ([configuration](https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/configuration/overview)), or every redeployment signs everyone out. They are stored with the EF Core key store in a `DataProtectionKeys` table ([key storage providers](https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/implementation/key-storage-providers)), shared by every replica, with a fixed application name. They aren't encrypted at rest: reading them needs the database password, which is a secret anyway. While the build generates the OpenAPI document there is no database, so the keys stay in memory then. Checked on the image locally: signed in, then a brand-new container from the same image, and the same browser is still signed in, with a single key in the table.
  - **Publishing:** the Image workflow builds the image on pull requests, and on main once CI has passed it pushes `ghcr.io/patajuade/recip-e-book:<commit>` with a build attestation ([publishing Docker images](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images)), with `GITHUB_TOKEN` and no stored secret. Never `latest`: a revision names the exact image it runs. A new package is private until its visibility is changed, and public container images are free and pulled without credentials ([billing](https://docs.github.com/en/billing/concepts/product-billing/github-packages)).
  - **Connection strings:** Neon's pooled string for the app ([Npgsql guide](https://neon.com/docs/guides/dotnet-npgsql), `SSL Mode=VerifyFull`), its direct string for migrations ("Schema migrations | Direct", [connection pooling](https://neon.com/docs/connect/connection-pooling)). The app's string is a Container Apps secret referenced by an environment variable ([secrets](https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets)); the migration string is typed into the terminal and kept nowhere.
  - **First deployment (2026-12-10), with the Azure CLI:** resource group, environment and app `recip-e-book` in France Central, next to the Neon database in Frankfurt. The environment has workload profiles with only the Consumption profile (no Dedicated profile, so no plan management fee, [billing](https://learn.microsoft.com/en-us/azure/container-apps/billing)) and keeps no logs (`azure-monitor` destination without diagnostic settings, so no Log Analytics workspace to pay for; the live log stream still works). The app: 0.5 vCPU and 1 GiB, 0 to 2 replicas (a burst of requests can't use more than two replicas of the free grant), external HTTPS ingress on port 8080 without insecure connections, the pooled connection string as the `db-connection` secret referenced by `ConnectionStrings__RecipEBook`. The first account was created with `Accounts__RegistrationOpen=true`, then the variable was removed (new revision; the session endpoint reports registration closed).
  - **Two portal traps**, the reason the first attempt was deleted: although France Central was selected, the resource group, the environment and the app all landed in Australia East, a quarter of a second away from the database (cause not found: check the region of each resource after creating it), and the portal writes its default health probes into the app with the target port of the moment: created with 8000, the probes stayed on 8000 after the ingress moved to 8080, so every replica was killed as "Container crashing" with an empty console log. Created with the CLI, the app has no stored probes and gets the defaults on the ingress port ([health probes](https://learn.microsoft.com/en-us/azure/container-apps/health-probes)).
  - At start-up the logs show `Cannot load library libgssapi_krb5.so.2`: Npgsql looks for Kerberos (GSSAPI) support, which the `aspnet` image doesn't include and the app doesn't use; the connection goes on with a password.
- 2026-12-12 — **Account menu** (#221, developer's request: the header was crowded). The theme, the languages, the email and « Se déconnecter » move behind one account icon at the end of the header, built with [CDK Menu](https://material.angular.dev/cdk/menu/overview) like the theme picker before it: the languages are `menuitemradio` items, the theme a submenu (`lib-theme-menu`, the former picker without its own button), then « Se déconnecter », or « Se connecter » for a visitor. The button's label includes the email, since screen readers in a menu only read its items. While the session is unknown (offline), only the language and the theme show. Two CDK details: a submenu opens beside its item, so on a phone, with no room on either side, `cdkMenuPosition` adds the positions below the item; and the CDK opens a submenu when the mouse enters its item and **toggles** it on click, so hovering then clicking « Thème » closed it. A small directive (`appOpenOnClick`) opens it again after the click, as Angular Material's submenus do; a tap on a phone already worked, since the CDK ignores hovering after a touch. The `LanguageSwitcher` component is removed.
- 2026-12-16 — **Explaining the week page, free meals into recipes** (#227, developer's request after trying #149). The week page serves two purposes, now said in one sentence under its title (developer's choice over a box to dismiss): plan the meals to make the shopping list, and check them day by day to keep track of what was eaten. Only recipes fill the shopping list, which the add dialog (under « Ajouter « … » sans recette ») and the shopping list dialog now say. A free meal (« pomme ») gets « Créer la recette »: the new recipe form opens with the title prefilled, and once saved **the meal is replaced by the new recipe** (developer's choice), so it counts in the next shopping list. The recipes scope can't import the planner (`scope:planner` → `scope:recipes`, never the reverse), so the form only knows a generic return address: `/recipes/new?title=…&returnTo=…`. After creating, it goes to `returnTo` with the new id as `recipe`; `/planner/entries/:entryId/recipe?day=&recipe=` (planner) reads that day's entries, replaces the meal with the recipe (`PUT`, servings from the recipe, 1 without, as when planning one), then shows the week. Without `recipe` (« Annuler »), it only shows the week; a meal deleted meanwhile or already a recipe is left alone. **Security:** `returnTo` is only followed when it is a path of the app (`/` not followed by `/` or `\`), otherwise the form goes to the recipe as usual, so a crafted link can't send someone to another site after saving (an "open redirect"). **History:** the way back replaces the form and the linking page in the browser history (`replaceUrl`), so « back » returns to the week before instead of a blank form that could create the recipe twice. Browser test (three runs): the texts, the prefilled title, the meal replaced (same entry, servings of the recipe), in the next shopping list, cancel (nothing created, meal unchanged), back and forward, a foreign `returnTo` ignored, the phone layout.
- 2026-12-15 — **The week's shopping list** (#149). « Faire la liste de courses » on the week page opens a CDK dialog, built like the recipe's « Ajouter à une liste de courses » (#142): the days to shop for (from today on in the current week, the whole week otherwise), then **each planned recipe once**, with how many meals it is planned for and the servings to cook, prefilled with the recipe's own. The planned servings are never added up: soup on two evenings is cooked once (developer's decision in #147, then « les portions de la recette » as the default). Meals already eaten don't count; free items (« pomme ») and deleted recipes have nothing to copy and are named as not added. Then an existing list or a new one, named after the week (« Semaine du 14 décembre »). **API:** `POST /api/shopping-lists/{id}/recipes/batch` copies several recipes in one `SaveChanges`, all or nothing: with one request per recipe, a failure halfway would leave half of the week in the list and a retry would copy that half twice. The copy itself is shared with `POST …/recipes`; 1 to 100 recipes (`[Length]` on the list), and an unknown or another user's recipe is a 400 with nothing added (the owner filter hides it, as for one recipe). `GET /api/plan-entries` now gives each entry its recipe's servings (`RecipeServings`), so the dialog needs no request per recipe; `MealPlanApi.update` now sends only the fields of `PlanEntryInput`, not the read-only ones it read. **Signal Forms:** the recipes are an array field with `applyEach`; a recipe with no meal on the chosen days is `hidden`, and a hidden field doesn't count for the form's validity (`FieldState.hidden` doc comment), so its servings can't block the submission; servings are `disabled` while the recipe is unchecked. Browser test (headless Chrome, throwaway database, three runs): default days, one line per recipe, the eaten meal and the past day left out, days added and removed, soup for 8 (6 carrots instead of 3), a simulated server failure then a plain retry (one list created, items copied once, in order), the link to the list, no recipe checked (message, nothing sent), Escape, and a 390 px phone without horizontal scrolling. Not tested on a real phone.
- 2026-12-14 — **Managing the meal moments** (#148). `/planner/moments`, linked from the week page (« Gérer les moments »): add, rename inline, delete after a confirmation that says where the meals go (they stay on their day, in « Autre »), like the shopping lists page. The order changes with ↑ and ↓ buttons rather than drag and drop, after the failure of moving a meal; they also work with the keyboard. The screen changes at once and each `PUT /api/meal-moments/order` waits for the previous one: every request holds the whole order, so two in parallel could arrive reversed and save the older one. Moving a row in the DOM takes the focus away, so it is put back on the same arrow, or the other one at either end, and a status message gives the new position to screen readers. Browser test: every moment to every position with quick clicks, the order on screen and the saved one compared each time.
- 2026-12-12 — **No moving a meal** (#147, developer's decision after trying it). Dragging a card to another cell (CDK drag and drop from a handle) and « Jour » / « Moment » selects in the edit dialog were built (PR #223, closed without merging, branch `feat/147-move-meal` kept), but drops were unreliable: some cells took the card, others didn't. The browser test had covered a single drop with the mouse and one with a finger, which hid it. The cause wasn't looked for. A meal planned in the wrong place is removed, then added again where it belongs. The API still accepts another date or moment in `PUT /api/plan-entries/{id}`, should the idea come back.
- 2026-12-11 — **Week page** (#147; moving a meal was then dropped, see below). New Nx scope `planner`, lazy route `/planner?day=YYYY-MM-DD`: the day in the URL gives the week and, on a phone, the day shown, so the back button, a reload and a shared link work; a missing or invalid day means today. Weeks start on Monday (ISO 8601). Large screens: one row per day, one column per moment, so seven days never squeeze the columns; phones: one day at a time with a tab per day. Both use the same HTML, aligned with [CSS subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid). Days are handled as `YYYY-MM-DD` text, like the API's `DateOnly`, and never as an instant that a time zone could move to the day before. Adding a meal (reworked after the developer tried it): one click on a recipe adds it with the recipe's servings (1 when it has none), and the planned servings appear nowhere: the developer's point is that servings matter when shopping, not when planning (soup two evenings in a row is « soupe » twice). So **#149 must not add up the planned servings** of each entry (that would buy twice the soup); the servings to cook are asked when making the week's shopping list. The edit dialog keeps the name of a free item and the eaten servings of an eaten meal; the edit button only shows when one of them applies. With hundreds of recipes, the dialog shows 8 at most (`limit` of `GET /api/recipes`), narrowed by the search and by one « Type de plat » filter (the course tags: the API filters on one tag); the typed text can also be added as a free item without a recipe. Checking and removing are optimistic, as on the shopping lists. Entries whose moment was deleted show in an « Autre » column, only present when needed. The date helpers and the grouping by day and moment are pure functions with unit tests. Not done: an entry is replaced as a whole by `PUT`, so two devices editing the same meal at the same time keep the last write.
- 2026-12-11 — **Meal planner: data and API** (#146).
  - **Nothing eaten is lost:** an entry is also the history phase 14 will count. Deleting a recipe keeps its entries, with the title it had when planned (developer's choice); until then they show its current title. Deleting a moment keeps its entries on their day, without a moment. Both links are `SET NULL` in the database, because recipes and moments are deleted with `ExecuteDeleteAsync`, which doesn't go through the change tracker.
  - **Days are `DateOnly`**, stored as a PostgreSQL `date` ([Npgsql](https://www.npgsql.org/doc/types/datetime.html)): Monday's lunch has no time zone, unlike `CreatedAt`. The client sends the two ends of the period, since the first day of the week depends on the country.
  - **One `PUT` per entry**, like the shopping list items: moving, changing the servings and checking as eaten all replace the entry, and what `GET` returned can be sent back as it is. Without eaten servings, checking an entry takes the planned ones; unchecking clears them.
  - **Default moments** (morning, noon, evening, snack) are created at sign-up, in the language of that request. They are then ordinary moments: the API never creates them again, so they can all be deleted. The migration creates them, in French, for the accounts that already exist.
  - **Security:** both tables have the owner query filter, and the recipe and the moment of an entry are looked up among the user's own. A foreign key alone would accept someone else's id.
- 2026-12-11 — **Rate limiting sign-in and sign-up** (#213).
  - **Why, on top of the lockout:** Identity's lockout counts the failures of one account. It doesn't stop one client from trying a common password on many accounts, or from making the server hash passwords in a loop. ASP.NET Core's [rate limiting middleware](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit) now counts the attempts per client IP address: a fixed window of 10 per minute, shared by `POST /api/auth/login` and `POST /api/auth/register`, whatever their result. Over it, the API answers `429` with `Retry-After` and a localized message, before the antiforgery check and the password hash; both forms say to wait a minute. `Accounts:AttemptsPerMinute` changes the limit (the integration tests raise it).
  - **The client can't choose its address:** `X-Forwarded-For` can be sent by anyone. Container Apps appends to it: "Only the rightmost IP is provided by Azure Container Apps" ([HTTP headers](https://learn.microsoft.com/en-us/azure/container-apps/ingress-overview#http-headers)). ASP.NET Core reads it from right to left with a `ForwardLimit` of 1 ([proxies](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/proxy-load-balancer)), so it takes exactly that entry. An integration test sends a forged one. With another proxy in front (a CDN), `ForwardLimit` must be reviewed.
  - **Limits of this choice:** the counters are in the memory of each instance, so with 2 replicas a client can get up to 20 attempts a minute, and a restart resets them. People behind the same address share the 10 attempts. It doesn't stop an attack spread over many addresses.
- 2026-12-11 — **Automatic deployment** (#184, developer's choices: an approval for production, the rate limiting split into #213).
  - **The chain:** CI on `main` → Image (publishes `ghcr.io/patajuade/recip-e-book:<commit>`) → **Deploy** (`.github/workflows/deploy.yml`). Deploy builds the migrations bundle from the same commit, then calls `deploy-environment.yml` for development, then for production. That reusable workflow downloads the bundle, applies the migrations, logs in to Azure, runs `az containerapp update --image`, waits until the new revision is the ready one (the previous revision keeps the traffic until then), and checks `/health`.
  - **Production approval:** the `production` GitHub environment has the developer as required reviewer; GitHub runs a job of that environment, and gives it the environment's secrets, only once the rules pass ([environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)). The approval is given in the run (**Review deployments**). Both environments only accept `main`. Each environment is a concurrency group, which keeps at most one `pending` deployment: a newer one replaces it.
  - **Azure without a stored password:** the workflow logs in with OpenID Connect ([GitHub Actions to Azure](https://learn.microsoft.com/en-us/azure/developer/github/connect-from-azure-openid-connect), `azure/login` with `id-token: write`). One user-assigned managed identity per environment (`id-recip-e-book-deploy-development`, `-production`) trusts only the token of its GitHub environment: issuer `https://token.actions.githubusercontent.com`, audience `api://AzureADTokenExchange`, subject `repo:Patajuade@60669565/recip-e-book@1423692795:environment:<name>`. That subject is the **immutable** format, with owner and repository IDs: repositories created after July 15, 2026 use it ([OIDC reference](https://docs.github.com/en/actions/reference/security/oidc)), and `GET /repos/{owner}/{repo}/actions/oidc/customization/sub` gives the exact prefix. Each identity has the built-in **Container Apps Contributor** role on its own container app only: the development workflow can't touch production. The environment secrets hold the client, tenant and subscription IDs, which grant nothing without a token GitHub signs for that environment. The caller passes each secret to the reusable workflow by name, where it is `required`: otherwise it "resolves to an empty string" without an error, even though the called job sets the environment ([reusing workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows)), which stopped the first run at the development migrations.
  - **Migrations:** "For automated deployment, use a migration bundle" ([EF Core](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying)): `dotnet ef migrations bundle --self-contained --target-runtime linux-x64`, built once and kept 30 days as an artifact (a production approval can come later). It runs with the direct connection string, an environment secret (`MIGRATIONS_CONNECTION_STRING`), and the environment's `ASPNETCORE_ENVIRONMENT` (so never the demo seed). The bundle builds the app's host, and `Program.cs` reads the connection string from configuration, so the workflow also sets `ConnectionStrings__RecipEBook`; without it the bundle can't create the `DbContext` (checked locally). Building the bundle creates the `DbContext` too, so CI gives it a placeholder (`Host=localhost`, never opened, not kept in the bundle) and `ASPNETCORE_ENVIRONMENT=Production`; locally the user secrets had hidden that need. `dotnet ef` also needs the packages restored first (`NETSDK1004` on a fresh checkout). Migrations run **before** the new image: for a moment the previous version runs on the new schema, so a migration must not break it (add first, remove in a later release).
  - **On pull requests**, Deploy only builds the bundle: a migration that doesn't compile fails there, and nothing is deployed.
  - **Roll back:** run Deploy by hand with the commit of an older image (`gh workflow run deploy.yml -f commit=<sha> -f environment=production`, still approved). The image goes back, the schema doesn't: an older version runs on the newer schema, which the rule above keeps possible.
- 2026-12-11 — **Two environments: development and production** (#183, developer's choices).
  - **What feeds them:** `main` feeds development; production gets **the same image**, already tried in development, when the developer decides (promotion, automated in #184). No `develop` branch: one branch to merge into, and production never runs an image built differently from the one tested.
  - **Development app:** `recip-e-book-dev` in the same Container Apps environment as production (Consumption profile, 0 to 2 replicas, the same free grant), at https://recip-e-book-dev.purpledesert-21afd489.francecentral.azurecontainerapps.io. It runs with `ASPNETCORE_ENVIRONMENT=Staging`, one of the names the framework provides ([environments](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/environments)): the API only checks `IsDevelopment()`, so Staging behaves like production (no demo seed, no OpenAPI or Scalar pages, HSTS). `Development` stays the local machine.
  - **Development database:** a second Neon project, `recip-e-book-dev` (Frankfurt, PostgreSQL 18), rather than a branch of the production project. A normal branch copies its parent's data, so production accounts would reach development; a schema-only branch copies no rows but is in Beta and would need an exception to the 7-day expiry of `neon.ts`. A separate project has its own credentials: the development secret opens nothing in production. Its migrations were applied as `Staging` (0 recipes afterwards: no seed). Locally, its strings are `DEV_DATABASE_URL` (pooled) and `DEV_DATABASE_URL_UNPOOLED` (direct) in `.env`; `neon.ts` and `.neon` still point at the production project.
  - **Same build everywhere:** both environments serve the production Angular build from the same image, service worker included (#58). Each origin is a separate PWA install. Nothing secret is in the Angular build.
  - **Accounts:** separate in each database; development sign-up is opened and closed like production's.
- 2026-12-11 — **Architecture diagrams and the production URL in the README** (#210, developer's request). Two [Mermaid](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) diagrams in §4, which GitHub renders from the text, so they stay versioned and editable: the path from the code to production (build band, then run band) and the inside of the app (Angular libs, API, database). The two bands are linked to each other rather than node to node, because "if any of a subgraph's nodes are linked to the outside, subgraph direction will be ignored" ([Mermaid flowcharts](https://mermaid.js.org/syntax/flowchart.html)), which stacked everything vertically. Checked by rendering both with `@mermaid-js/mermaid-cli`, outside the repository. The production URL is under the title and in §1, with sign-up closed: accounts on request through the GitHub profile.
- 2026-12-10 — **ASP.NET Core 10.0.16 before the first deployment** (#207). The build reported [GHSA-47j5-f64q-w7xc](https://github.com/advisories/GHSA-47j5-f64q-w7xc) (CVE-2026-136581, denial of service, medium), published that day: the ASP.NET Core runtime and the Identity packages from 10.0.0 to 10.0.15. The Microsoft packages of the API and the tests and the `dotnet-ef` tool go to 10.0.16, and `dotnet list package --vulnerable --include-transitive` finds nothing left. The runtime comes from the `aspnet:10.0` image, a tag that follows the patches: an image built after the fix runs 10.0.16 (checked with `dotnet --list-runtimes` inside it). So a security patch of the runtime needs a rebuild, not a code change; the Image workflow builds without a cache, so it always gets the current base image. The migrations' `ProductVersion` annotations stay at 10.0.13: they record the version that generated them.
- 2026-10-30 — **Landing page** (#188, scope chosen by the developer: for visitors who aren't signed in, at `/`, done now rather than after accounts). `/` used to redirect to `/recipes`; it now shows what the app is, two links into it (« Ouvrir mes recettes », « Mes listes de courses ») and four features (recipes, cooking mode, shopping lists, phone and offline). Until accounts exist (#53) the links lead straight into the app; with #53 they will lead to signing up / in, and a signed-in user will skip the page. The page lives in the app shell next to `NotFound` (it belongs to no feature scope) and is lazy loaded with `loadComponent`, so `main` doesn't grow (its chunk is 2.3 kB). The header's « Marmite » drawing became an `app-logo` component, shared by the header and the page. The installed PWA keeps opening on the recipes: the manifest's `start_url` is now `./recipes`, and its `id` stays `./`, so browsers treat the new manifest as an update of the installed app, not a new one ([MDN `id`](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/id): "Browsers will treat this new manifest as an update to the existing app because the `id` values match"). Checked in both languages at 390 and 1280 px: one `h1`, headings in order, no horizontal scroll, the main link opens the recipes.
- 2026-10-27 — **Screenshots retaken** (#176), same method as #160. The demo database got the shopping lists migration (`dotnet ef database update` with the `Release` configuration, so the developer's running API keeps its `Debug` files, and outside the Development environment, so without the French demo lists), then English lists created through the API. New row in the gallery: the « Add to list » dialog, and three phone screens (the lists, a list's items to buy, the checked items in the cart).
- 2026-10-27 — **Add a recipe to a shopping list** (#142). A button below the ingredients opens a CDK dialog: radios for the existing lists (the first one checked) and « Nouvelle liste » with a name field, the servings prefilled with the recipe's (hidden when it has none: nothing to scale). The dialog then says how many items were added and offers « Voir la liste » and « Fermer », instead of a toast with a link: a toast disappears on its own, so its link could vanish before a keyboard or screen reader user reaches it ([WCAG 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable)); the focus moves to the result message. The dialog lives in `recipes/feature` and calls `shopping/data-access`, hence `scope:recipes` → `scope:shopping` (never the reverse). Native radios work with `[formField]` (Signal Forms gives them the field's `name`, so arrow keys move within the group). Two traps found by the end-to-end test: CDK `closeOnNavigation` only covers history navigation (back/forward), not a router link (doc comment of `DialogConfig.closeOnNavigation` in `@angular/cdk`: "does not apply to navigation via anchor element unless using URL-hash based routing"), so the link closes the dialog itself; and an error returned by a Signal Forms submission action makes the form invalid **until a value changes**, and `submit()` doesn't run the action of an invalid form, so after a server failure a plain retry did nothing. Field errors (400) stay submission errors; other failures go in a separate signal. After a failed add, a retry reuses the list just created instead of creating another one.
- 2026-10-25 — **Cooking mode** (#46, features chosen by the developer). Route `/recipes/:id/cook`: one step at a time in big text (buttons, arrow keys, horizontal swipe with pointer events and `touch-action: pan-y`; one Next/Done button so keyboard focus survives the last step), ingredients to check off (not saved; below the step on a phone), and two services provided by the page with `@Service({ autoProvided: false })` ("It is up to the user to expose it in a providers list"), so they stop with it. `ScreenWakeLock` (`shared/util`) follows [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API): request again when the page becomes visible, release when done, show the state and let the user turn it off. Timers: `splitDurations` turns the durations of a step (fr/en, « 1 h 30 », « 10 min », « 45 secondes »; in « 10 à 15 min » only « 15 min ») into buttons; `CookingTimers` computes the time left from each end time, so it stays right when the browser throttles intervals in a hidden tab (the ring itself can then come late), and rings with Web Audio beeps (the `AudioContext` is created on the starting click, per the [autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)) and a vibration where `navigator.vibrate` exists; a ring is announced in a `role="alert"` region. The recipe form explains the duration format under « Étapes » (hint linked with `aria-describedby`) and shows, under each step, the timers that will be detected.
- 2026-10-26 — **Screenshots below the pitch** (#160, the repository is part of the developer's portfolio). A subsection of §1 rather than a new numbered section, so the issues linking to `#6-roadmap-phases` keep working. Captured with headless Chrome (DevTools protocol) at 1280×800 (phones 390×844, scale 2), as WebP (~0.5 MB in total), in `docs/screenshots/`. Data from a separate demo database: migrations applied with `dotnet ef database update` outside the Development environment (so without the French demo seed), connection string given as the `ConnectionStrings__RecipEBook` environment variable, English recipes created through the API; the development database is untouched. The gallery is a table whose images have fixed pixel widths: GitHub sizes table columns from their content, so equal widths keep the columns balanced (checked with GitHub's markdown rendering API). Retake them when features change the screens. The README title is a banner (#162): the « Marmite » logo and « Recip-e-book » in Young Serif, rendered by headless Chrome from `favicon.svg` and the Fontsource font file, on a transparent background in two versions (GitHub's light and dark text colors, `docs/brand/`), switched with `<picture>` and `prefers-color-scheme` (GitHub supports `<picture>`); the image is inside the `<h1>` with the app name as alt text.

### Session log

<!-- One entry per session, most recent first. Format:
#### YYYY-MM-DD — Phase N
- Done: …
- Learned: … (Angular/.NET concepts covered)
- Next step: …
- Open questions: …
-->

#### 2026-12-16 — Clearer week page

- In review: #227 explain the week page, turn a free meal into a recipe (branched from #149, whose PR #226 is still open).
- Next step: the Phase 12 validation on a phone, then Phase 13.

#### 2026-12-15 — The week's shopping list

- In review: #149 the week's shopping list, each recipe once for the servings to cook (default: the recipe's own).
- Merged: #148 manage the meal moments (PR #225).
- Next step: the Phase 12 validation on a phone (plan a week, check the meals eaten, shop for the week), then Phase 13.

#### 2026-12-14 — Meal moments

- In review: #148 manage the meal moments.
- Found: the API's built-in validation messages (« The Name field is required. ») are in English whatever the language. The forms check nearly everything before sending, so they rarely show. To do in its own issue.
- Next step: the week's shopping list (#149), which asks the servings to cook.

#### 2026-12-12 — Week page review, commands guide

- Week page (#147, PR #218), after the developer tried it: no planned servings anywhere (cards, add and edit dialogs), one click adds a recipe, the add dialog shows 8 recipes at most with course filters. Days on the side of the grid in short form (« Lun. 7 déc. », `Intl` short weekday and month, first letter capitalized in CSS), still read in full by screen readers.
- Done: #219 a [commands guide](docs/commands.md) to run the project by hand (PR #220); #147 the week page (PR #218); #221 one account menu for the theme, the language and signing out (PR #222).
- Dropped after trying it: moving a meal (PR #223, closed). A misplaced meal is removed and added again.
- Found: the local API answered 500 to everything, sign-up included, because the PostgreSQL container had stopped (restart policy `no`). Possible later change: `restart: unless-stopped` in `compose.yaml`.
- Next step: manage the meal moments (#148).

#### 2026-12-11 — Environments and automatic deployment

- Done: #210 architecture diagrams and the production URL in the README (PR #211); #183 development environment: Neon project `recip-e-book-dev`, Container App `recip-e-book-dev` running as `Staging`, the same image as production (PR #212), sign-up left open there.
- Done: #184 the Deploy workflow (migrations bundle, development, then production after approval), Azure access with OpenID Connect and one managed identity per environment (PR #214). The first run stopped before any change, on empty secrets in the reusable workflow (PR #215); the second one deployed development, then production once approved.
- Done: #213 rate limiting sign-in and sign-up per client IP address (PR #216), checked behind the Azure ingress on development: the 11th attempt gets a 429, with a different forged `X-Forwarded-For` on each request. An Azure budget of 5 € a month sends email alerts.
- Done: #146 the meal planner's data and API (PR #217).
- In review: #147 the week page, first part: see a week, add, edit, check and remove meals.
- To do before the end of the Azure free trial (30 days after sign-up, so around January 9, 2027 if the account dates from the first deployment): upgrade the subscription to pay-as-you-go, or Azure [disables it](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/subscription-disabled) and the app with it.
- Learned: Mermaid flowcharts on GitHub; ASP.NET Core environment names; Neon branches copy their parent's data, separate projects don't; OpenID Connect between GitHub Actions and Azure (federated credentials, immutable subject claims); GitHub environments, required reviewers and concurrency groups; reusable workflows; EF Core migration bundles; rate limiting partitions and how far `X-Forwarded-For` can be trusted.
- Next step: move a meal to another day or moment, with the mouse and the keyboard (#147, second part); the phone validation on production (phase 11).

#### 2026-12-10 — First deployment

- Done: #60: the repository linked to the Neon project (`neon init`, `neon.ts`, PR #206); the migrations applied to the Neon production database with its direct connection string, outside Development (no demo seed); #207 ASP.NET Core 10.0.16 (denial of service advisory published the same day, PR #208); the app deployed on Azure Container Apps in France Central with the Azure CLI, first account created, registration closed again.
- Learned: pooled and direct connection strings; reading a NuGet advisory; why a runtime patch only needs a rebuilt image; Container Apps revisions, secrets and health probes; reading a crash from the revision state when the console log is empty.
- Next step: the environments (#183) and the automatic deployment (#184), then the phone validation on production (phase 11).

#### 2026-11-15 — Hosting

- Done: #91 PostgreSQL (PR #204).
- In review: #60 hosting: one container image (the API serves the Angular build), published to ghcr.io; Azure Container Apps and Neon chosen; first deployment by hand.
- Learned: multi-stage Dockerfiles and the .NET container images (port 8080, non-root `app` user); TLS ending at a proxy, and forwarded headers; ASP.NET Core Data Protection and why its keys must outlive a container; `MapFallbackToFile` and route constraints; publishing an image from GitHub Actions with `GITHUB_TOKEN`.
- Next step: the first deployment (developer's accounts on Azure and Neon), then the environments (#183) and the automatic deployment (#184).

#### 2026-11-08 — Production database

- In review: #91 PostgreSQL instead of SQLite, the development data migrated.
- Learned: the Npgsql EF Core provider and how it maps dates (`timestamp with time zone`, UTC only); Docker Compose with a variable from `.env`; Testcontainers with `WebApplicationFactory`; .NET user secrets; one-file C# scripts (`dotnet run script.cs` with `#:package`).
- Next step: hosting (#60), then the environments (#183) and the automatic deployment (#184).

#### 2026-11-06 — User accounts

- Done: #197 accounts API (PR #201), first of three parts of #53.
- Done: #198 accounts pages (PR #202).
- Done: #199 each user owns their data (PR #203), which closes #53. Email later in #200.
- Learned:
  - ASP.NET Core Identity without its UI: `AddIdentityCore`, `AddIdentityCookies`, `IdentityUserContext`, `UserManager`, `SignInManager`;
  - cookies vs tokens in a browser, `HttpOnly` / `Secure` / `SameSite`, CSRF and antiforgery tokens tied to the user;
  - OWASP advice: password length rather than composition rules, one generic login error, account lockout;
  - functional route guards returning a `UrlTree`, `ngsw-bypass`, Cache Storage from the page, and testing a service worker by really stopping the servers, with a control;
  - EF Core named query filters reading the current user, `IgnoreQueryFilters`, a foreign key to an Identity user without a navigation in the domain;
  - a circular dependency between an interceptor and the service it calls, swallowed by a `try`/`catch`;
  - MSBuild's incremental build trusts file dates: a file restored with its old date isn't compiled again.
- Next step: phase 15: choose the production database (#91, #60), then the environments (#183) and the automatic deployment (#184).
- Open questions: the database for production (#91): PostgreSQL needs little rewriting, MongoDB a lot (no migrations, foreign keys or `Select` projections in its EF Core provider). To decide before the first deployment, since moving real data later is more work.

#### 2026-11-03 → 04 — Phase 9

- Done: Phase 9: #49 frontend unit tests (PR #195).
- Phase 9: #50 TypeScript types generated from the OpenAPI document (PR #196).
- Learned:
  - the Angular `@angular/build:unit-test` builder on a non-buildable lib, through its `buildTarget` option;
  - Angular test tools: `TestBed.runInInjectionContext`, `TestBed.tick()` for effects, Vitest fake timers, `HttpTestingController`, a host component for inputs and outputs;
  - checking that tests can fail: a deliberate bug per tested behavior, then the code restored;
  - build-time OpenAPI documents (`Microsoft.Extensions.ApiDescription.Server`), the app's entry point run by `GetDocument.Insider`, the web JSON defaults (`NumberHandling`), `ThrowOnBadRequest` and `StatusCodeSelector`;
  - `openapi-typescript`, npm `overrides` for a peer dependency range.
- Next step: phase 9 is done; phase 12 (meal planner), or the accounts (#53) that phase 15 waits for; #132 waits for .NET 11 (after November 10).
- Open questions: `openapi-typescript` 7.13 declares TypeScript 5 only; the `overrides` entry in `package.json` can go once it declares TypeScript 6.

#### 2026-10-23 → 31 — Phases 8 to 11 (+ planning of phases 11 to 15)

- Done:
  - Phase 7 end: #43 toasts (PR #130).
  - Phase 8 (UX polish & backend i18n): #44 global HTTP error interceptor with translated toasts (PR #131), #45 part 1: the API's own validation messages localized from `Accept-Language` (PR #133), #112 dark app themes as Tailwind design tokens (PR #135), #47 theme and accent picker with the CDK Menu (PR #136), #134 « Marmite » favicon and header logo (PR #137), #144 five two-tone themes (PR #145), #138 tag chips colored by category (PR #158), #46 cooking mode (PR #159), #164 a recipe's tags grouped by category (PR #165).
  - README for the portfolio: #160 screenshots below the pitch (PR #161), #162 title banner (PR #163).
  - Planning: phases 11 to 14 added at the developer's request: shopping lists & PWA, meal planner, foods & structured ingredients, nutrition dashboard (PR #143).
  - Phase 11 (shopping lists): #139 domain and database (PR #166), #140 API (PR #167), #141 pages (PR #168).
  - Phase 11 (end): #142 add a recipe to a shopping list (PR #169), #58 PWA, installable and readable offline (PR #175).
  - Phase 8: #170 no « New recipe » in the navigation (PR #171), #173 retry after a server error (PR #174).
  - README: #176 screenshots with the shopping lists (PR #177).
  - Phase 8: #48 missing translation keys (PR #178).
  - Phase 11: #180 shopping items on one line on a phone (PR #181).
  - Phase 9: #51 CI with GitHub Actions (PR #182).
  - Planning: phase 15, environments & deployment, added at the developer's request, after user accounts (#53) (PR #185).
  - Phase 9: #179 initial bundle back under its budget (PR #186).
  - Phase 10: #188 landing page (PR #189).
  - Phase 9: #187 one lazy chunk per page (PR #190).
  - Planning: #191 pagination and #192 loading skeletons added at the developer's request (phase 8).
  - Phase 8: #192 loading skeletons (PR #193).
  - Phase 8: #191 pagination (PR #194).
- Learned:
  - functional HTTP interceptors and `HttpErrorResponse`, a toast service with signals and a `role="status"` region;
  - .NET localization: `AddLocalization`, `UseRequestLocalization`, `.resx` files, `IStringLocalizer<T>`;
  - Tailwind v4 design tokens (`@theme inline` reading CSS variables), Fontsource fonts imported in `styles.css`;
  - Angular CDK: Menu (roles, keyboard, focus return), Dialog (`closeOnNavigation` only covers history navigation);
  - `@Service({ autoProvided: false })` for services provided by a page, Screen Wake Lock, Web Audio, pointer events;
  - EF Core: items in their own table vs a JSON column, `OnDelete(SetNull)` vs the default `ClientSetNull` with `ExecuteDeleteAsync`, filtered `Include` as an IDOR guard;
  - optimistic updates with `httpResource` (`WritableResource.update()`), `@let` for template narrowing;
  - Signal Forms: native radios with `[formField]`, submission errors kept until a value changes;
  - Nx scopes between features (`scope:recipes` → `scope:shopping`);
  - the Angular service worker: `ngsw-config.json` asset and data groups (freshness vs performance), `SwUpdate` events as signals, `navigator.onLine` as a hint only, the web app manifest and maskable icons;
  - Transloco Keys Manager (`find`, the `marker` function, `t(...)` comments for dynamic keys) and Validator, run as Nx `run-commands` targets;
  - GitHub Actions: `nx affected` with nx-set-shas, the token's `permissions`, actions pinned to a commit SHA, `concurrency`;
  - bundle analysis with the esbuild metafile (`statsJson`), esbuild tree shaking and the `sideEffects` field;
  - `loadComponent` per route and `import type`, so a routes file doesn't pull its pages in;
  - loading skeletons: a signal delayed with `effect` and timers (`onCleanup`), `aria-busy`, `motion-safe:`.
- Next step: phase 9 (#50 TS types from OpenAPI, #49 frontend unit tests, which would also cover `delayedLoading`) or phase 12; #132 waits for .NET 11 (after November 10).
- Open questions:
  - phase 11 validation on a phone (install the app, add a recipe to a list, check the items off in a store) waits for the production deployment (#184): no test phone for now.

#### 2026-10-19 → 23 — Phases 6 and 7 (+ phase 4 writes)

- Done:
  - Phase 6 (browse): #31 read models (PR #108), #32 read resources with `httpResource()` (PR #109), #33 list page with recipe cards and a `models` lib (PR #110), #34 title search and tag filter in the URL (PR #111), #35 detail page with Transloco Locale (PR #113), #36 `Intl.DurationFormat` pipe (PR #114).
  - Phase 4 writes: #17 `POST` with built-in validation (PR #115), #116 fixed translated tag catalog (PR #117), #18 `PUT` (PR #118), #19 `DELETE` (PR #119), #20 `GET /api/tags` (PR #120), #21 integration tests on in-memory SQLite (PR #121).
  - Phase 7 (create & edit): #37 Signal Forms recipe form (PR #122), #123 `LabeledField` (PR #124), #38 save (PR #125), #39 tag picker (PR #126), #40 API validation errors on fields (PR #127), #41 delete with a CDK Dialog confirmation (PR #128), #42 unsaved changes guard (PR #129), #43 toasts.
- Learned:
  - `httpResource()` (status signals, reload), route params and query params as `input()`s, RxJS debounce with `takeUntilDestroyed`;
  - Minimal API commands: `TypedResults` / `Results<…>`, `AddValidation()` + DataAnnotations, `CreatedAtRoute`, `ExecuteDeleteAsync`, `HasData` for reference data;
  - API safety: server-side validation as the source of truth, no mass assignment (id from the route only), idempotent DELETE, unknown tags refused even though the UI can't send them;
  - `WebApplicationFactory` integration tests;
  - Signal Forms: `form()`, schema rules, `applyEach`, `when`, `submit()` with server errors through `fieldTree`, custom controls (`FormValueControl`);
  - `linkedSignal`, `contentChild`, `afterRenderEffect`, `effect` with `onCleanup`, `@Service()`;
  - CDK Dialog, functional `canDeactivate` guard, `beforeunload`, live regions (`aria-live`, `role="status"`).
- Next step: phase 8, e.g. #44 global HTTP error interceptor, #45 backend localization (will translate the API's validation messages), #112 app theme, #47 dark mode, #46 cooking mode.
- Open questions:
  - whitespace-only titles/names are only caught by the API (client `required` accepts them);
  - no shared cache between pages (the edit page fetches the recipe again), accepted for now;
  - frontend unit tests still to set up (#49).

#### 2026-10-18 / 19 — Phase 5

- Done:
  - #22 Angular app `apps/web`, generated with explicit flags (Vitest via `@angular/build:unit-test`, no SSR, no e2e), lint target converted to the inferred plugin (PR #96).
  - #23 Tailwind v4 (PR #97).
  - #24 six libs with `type:`/`scope:` tags and `@nx/enforce-module-boundaries` rules (PR #98).
  - #26 data fetching with Angular resources (`httpResource()`) + `HttpClient` instead of TanStack Query (PR #100, docs only).
  - #27 `Accept-Language` interceptor (PR #101).
  - #28 dev proxy `/api/**` → `https://localhost:7288` (PR #102).
  - #30 routing with lazy-loaded recipes feature, 404 page, `withComponentInputBinding()` (PR #103).
  - #29 layout with header, navigation and language switcher; `nx-welcome` removed (PR #104).
  - i18n: #25 Angular i18n with one build per locale (PR #99), then replaced by **Transloco v8** in #105 (PR #106), because build-time i18n was too constraining.
- Learned:
  - Nx lib types and module boundaries (Nx convention, not Angular's);
  - standalone components: `imports`, `input()` / `input.required()`, signals, `@if` / `@for` with `track`;
  - template bindings: `[prop]`, `[attr.x]`, `[class.x]`, `(event)`;
  - router: `loadChildren`, route order, `redirectTo` + `pathMatch: 'full'`, `**`, `title`, `routerLink` / `routerLinkActive`, `<router-outlet>`;
  - functional interceptors and `inject()`;
  - Angular build-time i18n vs runtime i18n (Transloco: `*transloco="let t"`, `setActiveLang`, signals API, persist-lang);
  - custom `TitleStrategy`, `provideEnvironmentInitializer`;
  - the Vite-based dev server proxy;
  - `UseHttpsRedirection` and launch profiles.
- Next step: phase 6, starting with #31 (TS models + `RecipeApi`) and #32 (read resources with `httpResource()`).
- Open questions:
  - date formatting for the active language (#35: Transloco Locale l10n plugin or Angular locale data);
  - libs have no unit test runner yet (decide in phase 9, #49; the interceptor test is noted there);
  - in the agent's shell only, remove `NX_WORKSPACE_ROOT_PATH` before Nx commands (lowercase drive letter breaks Vitest).

#### 2026-10-18 — Phase 4 (reads)

- Done: #15 `GET /api/recipes` with accent-insensitive title search (normalized `SearchTitle` column) and tag filter (PR #94). #16 `GET /api/recipes/{id}` with `Results<Ok<T>, NotFound>` (PR #95). Long-term vision added to the README (PR #93: multi-user, database migration, companion app; issues #53, #91, #92).
- Learned: Minimal API route groups and extension methods, `TypedResults`, route constraints (`{id:guid}`); CQRS at the basic level (queries project to read DTOs, no MediatR); C# `record`, `static`, primary constructors; SQLite limits (case folding for ASCII only, no APPLY for projections of JSON collections → load the columns, then map in memory).
- Next step: the write endpoints (#17–#21) are postponed until after the frontend foundations, at the developer's request (the read endpoints are enough for phase 6).
- Open questions: tag name normalization when creating recipes (#17/#20); demo seeding vs integration tests (#21).

#### 2026-10-18 — Phase 3

- Done: #11 domain entities `Recipe`, `Tag`, `Ingredient`, `RecipeStep` (PR #87). #12 `AppDbContext` and entity configurations (PR #88). #13 SQLite connection and initial migration (PR #89). #14 idempotent demo recipes in development with `UseSeeding` / `UseAsyncSeeding` (PR #90).
- Learned: code-first EF Core; complex types stored as JSON (`ComplexCollection(...).ToJson()`); skip-navigation many-to-many; `IEntityTypeConfiguration` + `ApplyConfigurationsFromAssembly`; migrations with the local `dotnet ef` tool; value converters (UTC dates); connection strings and secrets (no secret in config files: user-secrets in dev, environment variables in prod, step added to #60).
- Next step: phase 4 (#15, #16).
- Open questions: killing `dotnet ef` mid-run leaves an abandoned `__EFMigrationsLock` row (fix in section 10).

#### 2026-10-18 — Phase 2

- Done: #79 whole repo formatted with Prettier (PR #80). #8 `nx add @nx/dotnet`, `RecipEBook.slnx`, API and integration test projects (PR #81). #9 Scalar, ProblemDetails (`AddProblemDetails` + `UseExceptionHandler` + `UseStatusCodePages`), `/health`, weather sample removed (PR #84, `Program.cs` written by the developer). #82 Postman files ignored (PR #83). #10 first integration test with `WebApplicationFactory<Program>` (PR #85).
- Learned: .NET vs ASP.NET Core (platform vs web framework, `Microsoft.NET.Sdk` vs `Microsoft.NET.Sdk.Web`); OpenAPI vs Swagger (spec vs tools) and Scalar; the ASP.NET Core pipeline (services before `Build()`, middlewares after); launch profiles (`dotnet run --launch-profile https`, first profile = `http` by default); `dotnet watch` hot reload; .NET 10 noun-first CLI (`dotnet package add`, `dotnet reference add`); xUnit `IClassFixture` and primary constructors; .NET 10 generates `public partial class Program` for tests.
- Next step: phase 3 (#11 domain entities, then EF Core + SQLite).
- Open questions: `nx format:check` without `--all` only checks changed files → use `--all` in CI (#51). C# formatter in VS Code still to decide (Prettier can't format C#; `.cs` files are saved with CRLF, normalized to LF by `.gitattributes`). `dotnet tool install/update` rewrites `.config/dotnet-tools.json` in its own style: run `nx format:write` afterwards.

#### 2026-10-18 — Official-docs audit

- Done: audited phases 0–1 against the official docs (Nx, @nx/angular, @nx/dotnet README, Microsoft .NET docs, fnm, npm, Prettier, git, VS Code, SQLite). Follow-up issues #71–#74: redo `nx init` interactively (PR #76), move the tool manifest to `.config/` (PR #75), official config templates (PR #77, stacked on #76), this docs update.
- Learned: `nx init` behaves differently with and without a `package.json` (`.nx/installation` mode for non-JS repos); npm 11 `install-scripts approve/deny`; `dotnet new editorconfig` / `gitignore` templates.
- Next step: once merged, phase 2 (#8: `nx add @nx/dotnet` + .NET projects).
- Open questions: C# formatter in VS Code (Prettier is the global default formatter and can't format C#), to decide in phase 2 from the C# Dev Kit docs. The VS Code terminal needs a full VS Code restart after installing tools that change the PATH (fnm).

#### 2026-10-17 — Phase 1

- Done: #5 Nx 23.3.0 + `@nx/angular` (Angular 22.1) + `@nx/dotnet`, `package-lock.json` committed, nx postinstall approved via npm `allowScripts` (PR #67). #6 `.gitignore` rewrite (PR #68, stacked on #67). #7 `.editorconfig`, `.gitattributes` (LF), Prettier 3.9.10, VS Code workspace settings (PR #69, stacked on #67).
- Learned: Nx inferred plugins (`plugins` in `nx.json`), `nx format`, npm 11 `allowScripts`, `.gitattributes` vs `core.autocrlf`.
- Next step: once merged, phase 2 (#8: create the .NET projects and register `@nx/dotnet`).
- Open questions: `npm audit` reports 7 vulnerabilities (1 high) in `undici`, a transitive dev dependency of the Nx/Angular tooling; revisit when upgrading Nx/Angular.

#### 2026-10-17 — Phase 0

- Done: #1 Node 24.22 via fnm + `.nvmrc` (PR #63), #2 .NET SDK 10.0.402 + `global.json` (PR #64), #3 dotnet-ef 10.0.13 as a local tool (PR #65), #4 VS Code extensions + `.vscode/extensions.json` (PR #66). PowerShell CurrentUser execution policy set to `RemoteSigned` (needed for the fnm profile hook and npm `.ps1` shims).
- Learned: SDK pinning with `global.json` (`rollForward`), .NET local tools (≈ npm devDependencies), Node version switching with fnm.
- Next step: once the PRs are merged, phase 1 (#5 Nx init, #6 .gitignore, #7 .editorconfig/.gitattributes/Prettier).
- Open questions: git uses `core.autocrlf=true` locally → `.gitattributes` with LF planned in #7. Agent shells may not load the PowerShell profile: if `node -v` isn't 24, run `fnm use` first. `dotnet dev-certs https --trust` will be needed in phase 2.

#### 2026-10-17 — Planning

- Done: defined pitch, stack, architecture and roadmap. Added Nx, Tailwind, EN/FR i18n and TanStack Query at the developer's request. Docs switched to English. Created the GitHub project board: 6 labels, 11 milestones, 60 issues (#1–#60).
- Finding: Node 18.12 and .NET SDK 6 installed → upgrade needed (phase 0). Docker missing → SQLite in dev. `gh` CLI installed and authenticated (with `project` scope).
- Next step: phase 0 (#1–#4), then phase 1.

---

## 8. Agent instructions

If you're a Claude agent picking up this project:

1. **Read this whole README**, especially [Progress & log](#7-progress--log), then check the [project board](https://github.com/users/Patajuade/projects/2) to know where we are.
2. **Languages**: talk with the developer **in French**. Write all documentation, code comments and **commit messages in English**.
3. **Teaching mode**: the goal is as much learning as shipping.
   - Move in **small steps**, explain every new concept (Angular or .NET) before or while introducing it.
   - For Angular, draw **parallels with React** where relevant (see section 9).
   - Flag "the old Angular way" when docs or online examples may cause confusion (NgModules, `*ngIf`, `@Input()` decorator, constructor-based DI…).
   - Regularly offer the developer to write a part herself (a component, an endpoint), then review her code.
4. **Respect the stack and architecture** described here. For any deviation, ask first, then record it under "Decisions".
5. **Official docs only — never improvise**:
   - Before installing or configuring anything (package, CLI flag, config file, generator, API), read the official docs of that tool and follow the documented procedure. Prefer official generators/templates (`nx g`, `dotnet new`, `npm init`, `npm pkg`…) over hand-written files.
   - Cite the doc pages you followed in the PR description.
   - The plan in this README and the planning issues were written from memory: treat API names and commands there as hints to verify, not as instructions.
   - When the docs are missing, ambiguous or contradict the actual tool behavior, or a workaround seems needed: **stop and ask the developer**. Never guess a flag or an option.
   - Check the actually installed versions: these tools move fast.
6. **i18n**: every new UI string needs its key in both `apps/web/public/i18n/en.json` **and** `fr.json` (the agent writes the translations; the developer reviews them). A component using `t(...)` imports `TranslocoDirective`.
7. **Nx**: generate apps and libs with Nx generators (not by hand), respect tags and module boundaries.
8. **Git**:
   - Always start from an up-to-date `main`. One branch per issue: `<type>/<issue>-<short-slug>` (`feat`, `fix`, `chore`, `docs`, `test`, `refactor`).
   - Conventional Commits in English, with `Closes #N` in the commit or PR body.
   - Push the branch and open a PR (`gh pr create`), then stop. **Never merge into `main`** (no `git merge` into main, no `gh pr merge`, no push to main): the developer reviews and merges PRs herself.
9. **Board (GitHub Projects, via `gh`)**:
   - At the start of a session, check the board and the current milestone's open issues.
   - When starting an issue, move it to _In Progress_ (`gh project item-edit`). Reference it in commits/PRs (`Closes #N`) so it closes and moves to _Done_ once merged into `main`. Issues closed outside a merge must be closed manually.
   - New task discovered along the way → create an issue in the right milestone with the right labels, and add it to the board. Don't add tasks to this README.
10. **End of session**: update the "Current phase" line if needed and add a session log entry (issues done, concepts learned, next step).

---

## 9. React → Angular cheat sheet

| React                                           | Modern Angular                                                                                  |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Function component                              | Standalone `@Component({ ... })` class, separate or inline HTML template                        |
| `useState`                                      | `signal()` → read `count()`, write `count.set()` / `count.update()`                             |
| `useMemo`                                       | `computed()`                                                                                    |
| `useEffect`                                     | `effect()` (use sparingly), `afterNextRender()` for DOM work                                    |
| Props                                           | `input()` / `input.required()`                                                                  |
| Callback prop (`onChange`)                      | `output()` + `(event)="..."` in the template                                                    |
| Controlled prop + callback (`value`/`onChange`) | `model()` + `[(value)]` (two-way binding)                                                       |
| `children`                                      | `<ng-content />` (content projection)                                                           |
| Context + Provider                              | Services + dependency injection (`inject()`)                                                    |
| Custom hooks                                    | Functions using `inject()` or `httpResource()`, called in an injection context                  |
| React Router                                    | Angular Router (`provideRouter`, `routerLink`, `loadComponent`)                                 |
| `useQuery` (TanStack)                           | `httpResource(() => url)`: signals `value()`, `isLoading()`, `error()`, refetch with `reload()` |
| `useMutation` (TanStack)                        | A `HttpClient` call (`post`, `put`, `delete`), then `reload()` on the affected resources        |
| `fetch` / axios                                 | `HttpClient` (returns Observables; uses `fetch` under the hood)                                 |
| react-hook-form (+ Zod)                         | Signal Forms: `form(signal(model), schema)`, `[formField]`, `field().errors()`                  |
| react-i18next `t('key')`                        | Transloco: `*transloco="let t"` then `t('key', { param })`; `translateSignal('key')` in code    |
| `{cond && <X/>}`                                | `@if (cond) { <x /> }`                                                                          |
| `list.map(i => <X key={i.id}/>)`                | `@for (i of list(); track i.id) { <x /> }`                                                      |
| `React.lazy` + `Suspense`                       | `loadComponent` in routes, `@defer` in templates                                                |
| `className={clsx(...)}`                         | `class="..."` + `[class.active]="isActive()"` (Tailwind works the same)                         |
| Radix / Headless UI                             | Angular CDK (dialog, overlay, drag-drop, a11y)                                                  |

---

## 10. Useful commands

_(To be completed along the phases: check project names with `nx show projects`.)_

The [commands guide](docs/commands.md) explains these commands: what each tool does, the everyday routines and what to check when something breaks.

```bash
# Toolchain (pinned in the repo: .nvmrc → Node 24, global.json → .NET SDK 10, .config/dotnet-tools.json → dotnet-ef)
fnm use                                 # switch to the Node version from .nvmrc (automatic on cd in a profile-enabled shell)
dotnet tool restore                     # restore local .NET tools (dotnet-ef)

# Nx
nx graph                                # project graph
nx show projects                        # detected projects
nx show project <name>                  # inferred tasks of a project
nx run-many -t serve                    # run frontend + backend
nx format:check --all                   # what CI runs (after npm ci and dotnet restore)…
nx affected -t lint test build i18n-find # …and this, against the last green commit of main

# Frontend + backend in dev: two terminals
dotnet watch run --project apps/api/RecipEBook.Api.csproj --launch-profile https   # 1. API on https://localhost:7288
nx serve web                                                                       # 2. app on http://localhost:4200, /api/** proxied to the API

# Frontend
nx serve web
nx build web
nx serve-static web                     # serve the production build
nx serve web --configuration=production # production build, /api proxied; the service worker registers but ends up degraded ("Hash mismatch"), so to test its cache serve dist/apps/web/browser statically
nx build web --statsJson                # also writes dist/apps/web/stats.json, to open in https://esbuild.github.io/analyze/
nx test web
nx test web-shared-util                 # a lib's specs (libs with specs: shared util, ui, i18n, recipes and shopping feature)
nx run-many -t test                     # every test target, the API integration tests included
nx run web-shared-api-types:generate    # after an API change and an API build: regenerate the TypeScript types
nx run web:i18n-find                    # translation files: valid JSON, no duplicate key, no key used in the code but missing
nx g @nx/angular:component libs/web/recipes/ui/src/lib/recipe-card/recipe-card
nx g @nx/angular:library libs/web/recipes/ui --tags=type:ui,scope:recipes

# Backend (from the root)
dotnet run --project apps/api --launch-profile https                          # API on https://localhost:7288 (/health, /scalar)
dotnet watch run --project apps/api/RecipEBook.Api.csproj --launch-profile https  # same, with hot reload
npm exec nx -- run RecipEBook.Api:run --launch-profile=https                   # same, through Nx
npm exec nx -- test RecipEBook.Api.IntegrationTests                           # integration tests (or `dotnet test`); Docker must be running: Testcontainers starts a PostgreSQL container

# Local database: PostgreSQL in Docker (Docker Desktop on Windows). Once: write POSTGRES_PASSWORD=<a password> in .env (git-ignored, read by compose.yaml), then store the connection string in the user secrets (Development only, outside the repository):
dotnet user-secrets set "ConnectionStrings:RecipEBook" "Host=localhost;Port=5432;Database=recipebook;Username=postgres;Password=<the same password>" --project apps/api
docker compose up -d                                   # start PostgreSQL, on 127.0.0.1:5432 only (data in the postgres-data volume)
docker compose down                                    # stop it; the data stays (`down -v` deletes it)
docker compose exec postgres psql -U postgres -d recipebook   # SQL shell on the local database (quote table names: SELECT * FROM "Recipes";)

# Container image (from the root)
docker build -t recip-e-book .                         # the production image: Angular build + API, port 8080
# Run it against the local PostgreSQL: on the compose network, the database host is "postgres". Writes need HTTPS, so locally send X-Forwarded-Proto: https as the ingress would.
docker run --rm --network recip-e-book_default -p 127.0.0.1:8080:8080 -e "ConnectionStrings__RecipEBook=Host=postgres;Database=<a test database>;Username=postgres;Password=<.env password>" recip-e-book

# Deployments (automatic: each merge into main reaches development, then production once approved in the Deploy run, "Review deployments")
gh run list --workflow deploy.yml                                                  # recent deployments
gh workflow run deploy.yml -f commit=<full commit sha> -f environment=production   # deploy a published image by hand, e.g. roll back (production still asks for the approval)
gh run view <run id> --log-failed                                                  # what failed

# Deployed databases (Neon), by hand only if needed (Deploy applies the migrations): the direct (not pooled) connection string of the target, outside Development so without the demo seed (PowerShell; Read-Host keeps it out of the shell history)
# Development: project recip-e-book-dev, environment 'Staging'. Production: project recip-e-book, environment 'Production'.
$env:ASPNETCORE_ENVIRONMENT = 'Staging'; $env:ConnectionStrings__RecipEBook = Read-Host 'Neon direct connection string'
dotnet ef database update --project apps/api --configuration Release

# Deployed apps (Azure Container Apps; Azure CLI, after `az login`). -n recip-e-book-dev: development; -n recip-e-book: production
az containerapp update -n recip-e-book -g recip-e-book --set-env-vars Accounts__RegistrationOpen=true            # open sign-up for a new account; close it again with --remove-env-vars Accounts__RegistrationOpen
az containerapp logs show -n recip-e-book -g recip-e-book --type console --tail 50 --format text                # app logs (--type system: Azure's own events; --follow: live)
az containerapp revision list -n recip-e-book -g recip-e-book -o table                                         # revisions, their state and traffic

# Backend (EF Core, from the root; the API and `dotnet ef` read the connection string from the user secrets)
dotnet ef migrations add <Name> --project apps/api --output-dir Infrastructure/Persistence/Migrations  # after a model change
dotnet ef database update --project apps/api           # create/upgrade the local database (also after pulling new migrations); in Development it also inserts the demo recipes if the database has none

dotnet ef migrations has-pending-model-changes --project apps/api  # model changed without a migration?
dotnet ef migrations remove --project apps/api          # undo the last, not yet applied, migration
```
