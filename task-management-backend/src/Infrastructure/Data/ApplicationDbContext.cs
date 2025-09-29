using System.Reflection;
using task_management_backend.Application.Common.Interfaces;
using task_management_backend.Domain.Entities;
using task_management_backend.Infrastructure.Data.Extensions;
using Microsoft.EntityFrameworkCore;

namespace task_management_backend.Infrastructure.Data;

public class ApplicationDbContext : DbContext, IApplicationDbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<Domain.Entities.Task> Tasks => Set<Domain.Entities.Task>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
        
        // Apply global filter for soft delete
        builder.ApplyGlobalFilters<bool>("IsDeleted", false);
    }
}
