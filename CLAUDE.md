# CLAUDE.md — ABP.IO Project Template

## Project Overview

This project follows the [ABP.IO](https://abp.io/) framework, an open-source application framework built on top of ASP.NET Core. ABP provides a complete infrastructure for building modern, enterprise-grade, modular web applications.

---

## Project Structure

```
MyAbpApp/
├── src/
│   ├── MyAbpApp.Application/          # Application layer — DTOs, Application Services
│   │   ├── Services/
│   │   └── MyAbpApp.Application.csproj
│   │
│   ├── MyAbpApp.Application.Contracts/ # Shared contracts — interfaces, DTOs
│   │   ├── Dtos/
│   │   ├── IServices/
│   │   └── MyAbpApp.Application.Contracts.csproj
│   │
│   ├── MyAbpApp.Domain/               # Domain layer — Entities, Domain Services
│   │   ├── Entities/
│   │   ├── Repositories/
│   │   └── MyAbpApp.Domain.csproj
│   │
│   ├── MyAbpApp.Domain.Shared/        # Shared domain constants, enums, exceptions
│   │   ├── MyAbpAppDomainErrorCodes.cs
│   │   └── MyAbpApp.Domain.Shared.csproj
│   │
│   ├── MyAbpApp.EntityFrameworkCore/  # EF Core integration — DbContext, Migrations
│   │   ├── EntityFrameworkCore/
│   │   ├── Migrations/
│   │   └── MyAbpApp.EntityFrameworkCore.csproj
│   │
│   ├── MyAbpApp.HttpApi/              # HTTP API layer — Controllers
│   │   ├── Controllers/
│   │   └── MyAbpApp.HttpApi.csproj
│   │
│   ├── MyAbpApp.HttpApi.Client/       # HTTP API client proxies (for microservice use)
│   │   └── MyAbpApp.HttpApi.Client.csproj
│   │
│   └── MyAbpApp.Web/                  # Web UI (Razor Pages or Blazor)
│       ├── Pages/
│       ├── wwwroot/
│       └── MyAbpApp.Web.csproj
│
├── test/
│   ├── MyAbpApp.Application.Tests/
│   ├── MyAbpApp.Domain.Tests/
│   └── MyAbpApp.Web.Tests/
│
├── MyAbpApp.sln
└── CLAUDE.md
```

---

## Key Concepts

### Domain Layer (`MyAbpApp.Domain`)
- Define **Entities** that extend `AggregateRoot<Guid>` or `Entity<Guid>`
- Define **Domain Services** for business logic that doesn't fit naturally in a single entity
- Define **Repository Interfaces** (implementations live in the EF Core layer)

### Application Layer (`MyAbpApp.Application`)
- Implement **Application Services** using `ApplicationService` base class
- Use **DTOs** for input/output (never expose domain entities directly)
- Use **AutoMapper** for entity-to-DTO mapping (configured via `ObjectMapping`)

### HTTP API Layer (`MyAbpApp.HttpApi`)
- Controllers derive from `AbpControllerBase`
- ABP auto-generates REST API from Application Services using **Dynamic API Controllers**

### Data Access (`MyAbpApp.EntityFrameworkCore`)
- `DbContext` extends `AbpDbContext<MyAppDbContext>`
- Configure entity mappings in `OnModelCreating`
- Run migrations with `dotnet ef migrations add <Name>`

---

## Conventions

- **Naming**: Follow ABP conventions — `I{Entity}AppService`, `{Entity}Dto`, `Create{Entity}Dto`
- **Permissions**: Define constants in `Domain.Shared` and register in `PermissionDefinitionProvider`
- **Localization**: Use `L["Key"]` for localizable strings; JSON files live in `Domain.Shared/Localization`
- **Exception Handling**: Throw `BusinessException` with error codes defined in `MyAbpAppDomainErrorCodes`
- **Authorization**: Use `[Authorize(MyAbpAppPermissions.EntityName.Create)]` attributes on app services

---

## Getting Started

### Prerequisites
- .NET 8 SDK
- SQL Server (or PostgreSQL) for the database
- Node.js (for frontend tooling if using MVC/Razor UI)
- ABP CLI: `dotnet tool install -g Volo.Abp.Cli`

### Initial Setup

```bash
# Restore NuGet packages
dotnet restore MyAbpApp.sln

# Apply database migrations
dotnet run --project src/MyAbpApp.DbMigrator

# Run the web application
dotnet run --project src/MyAbpApp.Web
```

### Creating a New Entity (Example: `Product`)

1. **Domain** — define `Product.cs` in `MyAbpApp.Domain/Products/`
2. **Domain.Shared** — add permission constants and DTO contracts
3. **Application.Contracts** — add `IProductAppService.cs` and DTOs
4. **Application** — implement `ProductAppService.cs`
5. **EntityFrameworkCore** — add `DbSet<Product>`, configure mapping, add migration
6. **HttpApi** — add `ProductController.cs` (or rely on Dynamic API Controllers)
7. **Web** — add Razor Pages for CRUD UI

---

## Useful ABP CLI Commands

```bash
# Create a new ABP application
abp new MyAbpApp -t app

# Add a new module
abp add-module Volo.Abp.AuditLogging

# Generate CRUD pages (suite)
abp suite generate
```

---

## References

- ABP Documentation: https://docs.abp.io
- ABP GitHub: https://github.com/abpframework/abp
- ABP Community: https://community.abp.io
