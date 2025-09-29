using task_management_backend.Domain.Entities;
using task_management_backend.Domain.Enums;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace task_management_backend.Infrastructure.Data;

public static class InitialiserExtensions
{
    public static async System.Threading.Tasks.Task InitialiseDatabaseAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();

        var initialiser = scope.ServiceProvider.GetRequiredService<ApplicationDbContextInitialiser>();

        await initialiser.InitialiseAsync();
        await initialiser.SeedAsync();
    }
}

public class ApplicationDbContextInitialiser
{
    private readonly ILogger<ApplicationDbContextInitialiser> _logger;
    private readonly ApplicationDbContext _context;

    public ApplicationDbContextInitialiser(ILogger<ApplicationDbContextInitialiser> logger, ApplicationDbContext context)
    {
        _logger = logger;
        _context = context;
    }

    public async System.Threading.Tasks.Task InitialiseAsync()
    {
        try
        {
            await _context.Database.EnsureCreatedAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while initialising the database.");
            throw;
        }
    }

    public async System.Threading.Tasks.Task SeedAsync()
    {
        try
        {
            await TrySeedAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while seeding the database.");
            throw;
        }
    }

    public async System.Threading.Tasks.Task TrySeedAsync()
    {
        // Seed initial tasks if none exist
        if (!_context.Tasks.Any())
        {
            var tasks = new[]
            {
                new Domain.Entities.Task
                {
                    Title = "Complete project documentation",
                    Description = "Write comprehensive documentation for the task management system",
                    Status = Domain.Enums.TaskStatus.InProgress,
                    Priority = TaskPriority.High,
                    DueDate = DateTime.UtcNow.AddDays(3)
                },
                new Domain.Entities.Task
                {
                    Title = "Review code changes",
                    Description = "Review pull requests from team members",
                    Status = Domain.Enums.TaskStatus.Pending,
                    Priority = TaskPriority.Medium,
                    DueDate = DateTime.UtcNow.AddDays(1)
                },
                new Domain.Entities.Task
                {
                    Title = "Setup CI/CD pipeline",
                    Description = "Configure automated deployment pipeline",
                    Status = Domain.Enums.TaskStatus.Pending,
                    Priority = TaskPriority.High,
                    DueDate = DateTime.UtcNow.AddDays(5)
                },
                new Domain.Entities.Task
                {
                    Title = "Update dependencies",
                    Description = "Update all NuGet packages to latest versions",
                    Status = Domain.Enums.TaskStatus.Completed,
                    Priority = TaskPriority.Low,
                    DueDate = DateTime.UtcNow.AddDays(-2)
                },
                new Domain.Entities.Task
                {
                    Title = "Prepare demo presentation",
                    Description = "Create slides and demo for stakeholder meeting",
                    Status = Domain.Enums.TaskStatus.Pending,
                    Priority = TaskPriority.Medium,
                    DueDate = DateTime.UtcNow.AddDays(7)
                }
            };

            _context.Tasks.AddRange(tasks);
            await _context.SaveChangesAsync();
        }
    }
}
