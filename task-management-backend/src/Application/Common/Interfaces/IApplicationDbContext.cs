using task_management_backend.Domain.Entities;

namespace task_management_backend.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<Domain.Entities.Task> Tasks { get; }

    System.Threading.Tasks.Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
