# Commands guide

How to run and maintain Recip-e-book by hand: what each tool does, the everyday routines, the
commands of each tool, and what to check when something breaks. [README §10](../README.md#10-useful-commands)
is the short list; this guide explains it.

Every command runs in a terminal **at the root of the repository** (`F:\Bureau\recip-e-book`),
in PowerShell unless said otherwise. `<something>` is a value to replace.

## Contents

1. [Who does what](#1-who-does-what)
2. [Everyday routines](#2-everyday-routines)
3. [Node and npm](#3-node-and-npm)
4. [Nx and the Angular app](#4-nx-and-the-angular-app)
5. [.NET: the API](#5-net-the-api)
6. [EF Core: the database schema](#6-ef-core-the-database-schema)
7. [Docker: the local database](#7-docker-the-local-database)
8. [Troubleshooting](#8-troubleshooting)

## 1. Who does what

| Tool                      | Role in this project                                                              | React world equivalent                   |
| ------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------- |
| **fnm**                   | Installs Node and switches to the version in `.nvmrc` (24)                        | nvm                                      |
| **npm**                   | Installs the JavaScript packages listed in `package.json`                         | the same                                 |
| **Nx**                    | Runs the tasks of every project (serve, build, test, lint) and caches the results | the `scripts` of `package.json`, smarter |
| **Angular build**         | Compiles the app; Nx calls it, you never call it directly                         | Vite                                     |
| **.NET SDK** (`dotnet`)   | Builds, runs and tests the API (C#)                                               | Node, npm and Jest at once, for C#       |
| **EF Core** (`dotnet ef`) | Turns the C# model into database tables, through migrations                       | Prisma migrate                           |
| **Docker**                | Runs PostgreSQL in a container, so nothing is installed on Windows                | the same                                 |

Two programs run while you develop:

- the **API** on https://localhost:7288 (`/scalar` lists its endpoints), which talks to PostgreSQL;
- the **app** on http://localhost:4200, whose `/api/...` requests the dev server forwards to the API.

So the app needs the API, and the API needs PostgreSQL, which needs Docker Desktop.

## 2. Everyday routines

### Start working

```powershell
# 1. Start Docker Desktop (from the Start menu), wait until it says "Engine running"
docker compose up -d          # 2. start PostgreSQL (does nothing if it already runs)

# 3. terminal 1: the API, restarted on each C# change
dotnet watch run --project apps/api/RecipEBook.Api.csproj --launch-profile https

# 4. terminal 2: the app, reloaded on each change
npx nx serve web
```

Then open http://localhost:4200. `Ctrl+C` in a terminal stops what runs in it.

### After `git pull` or switching branch

Someone (or a merged pull request) may have changed the packages or the database schema:

```powershell
npm ci                                       # if package-lock.json changed
dotnet tool restore                          # if .config/dotnet-tools.json changed
dotnet ef database update --project apps/api # if there are new migrations (harmless otherwise)
```

When in doubt, run all three: each one does nothing if there is nothing to do (except `npm ci`,
which takes a minute because it reinstalls everything).

### Before pushing

What CI checks, so you know before GitHub tells you:

```powershell
npx nx format:check --all                     # formatting (fix with: npx nx format:write)
npx nx affected -t lint test build --base=main # every project changed since main, and the ones that use them
```

`affected` only runs what your changes can break; the API integration tests need Docker running.

### Stop working

`Ctrl+C` in both terminals. PostgreSQL can keep running; `docker compose stop` stops it, and the
data stays.

## 3. Node and npm

```powershell
node -v          # the Node version in use: must start with v24
fnm use          # switch to the version in .nvmrc (fnm install first if it says it's missing)
fnm list         # installed Node versions
npm ci           # install exactly the versions of package-lock.json (deletes node_modules first)
npm install      # also installs, but may update package-lock.json: use it to add a package
npm install <package>          # add a dependency (package.json and package-lock.json change: commit both)
npx <command>    # run a tool installed in node_modules, not a global one
```

Use `npm ci` after a pull, `npm install <package>` only to add a package on purpose.
Docs: [npm ci](https://docs.npmjs.com/cli/commands/npm-ci), [fnm](https://github.com/Schniz/fnm).

## 4. Nx and the Angular app

Nx knows every project of the repository (the app `web`, the libraries `web-recipes-feature`…,
the API `RecipEBook.Api`) and their tasks (_targets_). The general form is
`npx nx <target> <project>`.

```powershell
# Find your way
npx nx show projects                # every project
npx nx show project web             # the targets of one project
npx nx graph                        # who depends on whom, in the browser

# The app
npx nx serve web                    # dev server on http://localhost:4200
npx nx build web                    # production build, in dist/apps/web
npx nx serve-static web             # serve that build, to try it as in production
npx nx test web                     # the app's unit tests
npx nx test web-shared-util         # the unit tests of one library
npx nx lint web                     # ESLint, including the rules on which library may import which
npx nx run web:i18n-find            # translation keys used in the code but missing from en.json / fr.json (crashes on Windows for now, a bug of the tool: CI runs it on Linux)

# Several projects at once
npx nx run-many -t test             # a target on every project that has it
npx nx affected -t test --base=main # only the projects changed since main

# Formatting (Prettier)
npx nx format:write                 # format the files changed since main
npx nx format:check --all           # check everything, as CI does

# After an API change: regenerate the TypeScript types from the API (build the API first)
npx nx run web-shared-api-types:generate

# Something odd (old results, a task that hangs): clear the cache and stop the Nx background process
npx nx reset
```

Nx stores the result of each task: run `npx nx test web` twice without a change and the second run
is instant ("read from the cache"). Add `--skipNxCache` to force a real run.

To create a component or a library, Nx has generators, for example
`npx nx g @nx/angular:component libs/web/recipes/ui/src/lib/recipe-card/recipe-card`. Add
`--dry-run` to see what they would create without writing anything.

Docs: [running tasks](https://nx.dev/docs/features/run-tasks),
[affected](https://nx.dev/docs/features/ci-features/affected),
[all Nx commands](https://nx.dev/docs/reference/nx-commands).

## 5. .NET: the API

```powershell
dotnet --info                       # SDK installed and used (global.json asks for .NET 10)

# Run
dotnet run --project apps/api --launch-profile https          # the API on https://localhost:7288
dotnet watch run --project apps/api/RecipEBook.Api.csproj --launch-profile https   # same, restarted on each change

# Build and test
dotnet build -c Release             # build the whole solution (RecipEBook.slnx); -c Release as in CI
dotnet test -c Release              # the API integration tests (Docker must run: they start their own PostgreSQL)
dotnet test -c Release --filter "FullyQualifiedName~MealPlan"  # only the tests whose name contains MealPlan

# Packages (NuGet, the npm of .NET)
dotnet restore                      # download the packages (build and test do it too)
dotnet add apps/api package <Package.Name>   # add a package to the API project

# Local tools (dotnet-ef), pinned in .config/dotnet-tools.json
dotnet tool restore
```

**Secrets.** The local database password is in the _user secrets_, a file outside the repository
read only in Development:

```powershell
dotnet user-secrets set "ConnectionStrings:RecipEBook" "Host=localhost;Port=5432;Database=recipebook;Username=postgres;Password=<the .env password>" --project apps/api
```

Never put a password in `appsettings*.json`: those files are committed.

Docs: [.NET CLI](https://learn.microsoft.com/en-us/dotnet/core/tools/),
[dotnet watch](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-watch),
[user secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets).

## 6. EF Core: the database schema

A **migration** is a C# file that says how to go from one database schema to the next. The
database keeps a list of the migrations already applied (`__EFMigrationsHistory` table), so
`database update` only applies the new ones.

```powershell
dotnet ef database update --project apps/api       # apply the migrations not applied yet
dotnet ef migrations list --project apps/api       # every migration, "(Pending)" for the ones not applied

# After changing an entity or the DbContext
dotnet ef migrations add <Name> --project apps/api --output-dir Infrastructure/Persistence/Migrations
dotnet ef migrations has-pending-model-changes --project apps/api   # model changed without a migration?
dotnet ef migrations remove --project apps/api     # delete the last migration, only if not applied anywhere yet
```

Read a new migration before applying it: check that it doesn't drop a column or a table you want
to keep. The deployed databases get their migrations from the Deploy workflow, never by hand.

Docs: [EF Core CLI](https://learn.microsoft.com/en-us/ef/core/cli/dotnet).

## 7. Docker: the local database

`compose.yaml` describes one service, `postgres`. Its data lives in a Docker **volume**
(`postgres-data`), not in the container, so removing the container keeps the data.

```powershell
docker compose up -d                # create and start PostgreSQL in the background
docker compose ps                   # is it running? (STATUS "Up"); add -a to also see stopped ones
docker compose logs -n 50 postgres  # its last 50 log lines (-f to follow them live)
docker compose stop                 # stop it; start again with docker compose start or up -d
docker compose down                 # stop and remove the container; the data stays
docker compose exec postgres psql -U postgres -d recipebook   # SQL shell on the local database
```

In the SQL shell: `\dt` lists the tables, `\d "Recipes"` describes one, `\q` quits. Table names
need double quotes: `SELECT "Title" FROM "Recipes";`.

> **Careful:** `docker compose down -v` also deletes the volume, so **every local recipe and
> account**. Only use it to start from an empty database on purpose.

Docs: [docker compose](https://docs.docker.com/reference/cli/docker/compose/),
[psql](https://www.postgresql.org/docs/current/app-psql.html).

## 8. Troubleshooting

Start from the error message, then check the chain: Docker → PostgreSQL → API → app.

| Symptom                                                                          | Likely cause                                                                 | Check, then fix                                                                                                                                             |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The API answers **500** to everything, sign-up and sign-in included              | PostgreSQL is stopped (after a restart of the computer or of Docker Desktop) | `docker compose ps` → `docker compose up -d`                                                                                                                |
| `Failed to connect to 127.0.0.1:5432`                                            | Same                                                                         | Same                                                                                                                                                        |
| `docker` commands fail with "cannot connect to the Docker daemon" / a pipe error | Docker Desktop isn't started                                                 | Start it, wait for "Engine running"                                                                                                                         |
| Every page shows an error message (server unreachable, or a server problem)      | The API isn't running, or PostgreSQL is stopped                              | Is the API terminal still running? Then `docker compose ps`                                                                                                 |
| `address already in use` / `port 7288` taken                                     | The API (or the app, port 4200) already runs in another terminal             | Find it: `Get-NetTCPConnection -LocalPort 7288 -State Listen` gives its `OwningProcess`, then `Stop-Process -Id <that number>`, or close the other terminal |
| The API starts but an error mentions a missing column or table                   | New migrations not applied                                                   | `dotnet ef migrations list --project apps/api` → `dotnet ef database update --project apps/api`                                                             |
| `Cannot find module` / an import that doesn't exist                              | Packages not up to date after a pull                                         | `npm ci`                                                                                                                                                    |
| Nx gives odd or old results, or hangs                                            | Its cache or background process                                              | `npx nx reset`                                                                                                                                              |
| `node` errors about syntax or an unsupported engine                              | Wrong Node version                                                           | `node -v`, then `fnm use`                                                                                                                                   |
| A test passes locally but fails in CI                                            | CI runs on Linux, from a clean install                                       | Read the failed step: `gh run view <run id> --log-failed`                                                                                                   |

Reading a .NET error: the useful line is usually the **first** `Exception` and the first line
below it that points to a file of `apps/api`; the rest is the framework's call stack.
