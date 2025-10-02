# Multi-stage build for .NET API
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy project files
COPY ["src/InventoryManagement.Api/InventoryManagement.Api.csproj", "src/InventoryManagement.Api/"]
COPY ["src/InventoryManagement.Application/InventoryManagement.Application.csproj", "src/InventoryManagement.Application/"]
COPY ["src/InventoryManagement.Domain/InventoryManagement.Domain.csproj", "src/InventoryManagement.Domain/"]
COPY ["src/InventoryManagement.Infrastructure/InventoryManagement.Infrastructure.csproj", "src/InventoryManagement.Infrastructure/"]

# Restore dependencies
RUN dotnet restore "src/InventoryManagement.Api/InventoryManagement.Api.csproj"

# Copy source code
COPY . .

# Build the application
WORKDIR "/src/src/InventoryManagement.Api"
RUN dotnet build "InventoryManagement.Api.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "InventoryManagement.Api.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "InventoryManagement.Api.dll"]
