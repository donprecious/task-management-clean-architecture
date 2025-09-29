# Use the official .NET 9 SDK image for building
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build

# Set the working directory
WORKDIR /src

# Copy global.json and Directory.*.props files first for better caching
COPY global.json ./
COPY Directory.Build.props ./
COPY Directory.Packages.props ./

# Copy solution file
COPY task-management-backend.sln ./

# Copy all project files for dependency resolution
COPY src/Domain/Domain.csproj ./src/Domain/
COPY src/Application/Application.csproj ./src/Application/
COPY src/Infrastructure/Infrastructure.csproj ./src/Infrastructure/
COPY src/Web/Web.csproj ./src/Web/
COPY tests/Application.UnitTests/Application.UnitTests.csproj ./tests/Application.UnitTests/
COPY tests/Domain.UnitTests/Domain.UnitTests.csproj ./tests/Domain.UnitTests/
COPY tests/Application.SharedTest/Application.SharedTest.csproj ./tests/Application.SharedTest/
COPY tests/Infrastructure.IntegrationTests/Infrastructure.IntegrationTests.csproj ./tests/Infrastructure.IntegrationTests/

# Restore dependencies
RUN dotnet restore

# Copy the entire source code
COPY . .

# Build the application
WORKDIR /src/src/Web
RUN dotnet build -c Release --no-restore

# Publish the application
RUN dotnet publish -c Release --no-build -o /app/publish

# Use the official .NET 9 runtime image for the final stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime

# Set the working directory
WORKDIR /app

# Create data directory for SQLite database
RUN mkdir -p /app/data

# Copy the published application from the build stage
COPY --from=build /app/publish .

# Create a non-root user for security
RUN addgroup --system --gid 1001 dotnet \
    && adduser --system --uid 1001 --ingroup dotnet --shell /bin/false dotnet \
    && chown -R dotnet:dotnet /app

# Switch to the non-root user
USER dotnet

# Expose the port that the application listens on
EXPOSE 8080

# Set environment variables
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Set the entry point
ENTRYPOINT ["dotnet", "task_management_backend.Web.dll"]