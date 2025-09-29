using task_management_backend.Application.Common.Interfaces;
using task_management_backend.Application.Common.Models;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Application.Tasks.Commands.CreateTask;

public record CreateTaskCommand : IRequest<Result<int>>
{
    public string Title { get; init; } = string.Empty;
    public string? Description { get; init; }
    public Domain.Enums.TaskStatus? Status { get; init; } = Domain.Enums.TaskStatus.Pending;
    public TaskPriority? Priority { get; init; } = TaskPriority.Low;
    public DateTime DueDate { get; init; }
}

public class CreateTaskCommandHandler : IRequestHandler<CreateTaskCommand, Result<int>>
{
    private readonly IApplicationDbContext _context;

    public CreateTaskCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<int>> Handle(CreateTaskCommand request, CancellationToken cancellationToken)
    {
        
            var entity = Domain.Entities.Task.Create(
                request.Title,
                request.Description,
                request.Priority ?? TaskPriority.Low,
                request.DueDate);

            entity.Status = request.Status ?? entity.Status;

            await _context.Tasks.AddAsync(entity, cancellationToken);

            await _context.SaveChangesAsync(cancellationToken);

            return Result<int>.Success(entity.Id, "Task created successfully");
     
    }
}
