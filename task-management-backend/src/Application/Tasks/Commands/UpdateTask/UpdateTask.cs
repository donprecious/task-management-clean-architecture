using task_management_backend.Application.Common.Interfaces;
using task_management_backend.Application.Common.Models;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Application.Tasks.Commands.UpdateTask;

public record UpdateTaskCommand : IRequest<Result>
{
    public int Id { get; init; }
    public string Title { get; init; } = string.Empty;
    public string? Description { get; init; }
    public Domain.Enums.TaskStatus Status { get; init; }
    public TaskPriority Priority { get; init; }
    public DateTime DueDate { get; init; }
}

public class UpdateTaskCommandHandler : IRequestHandler<UpdateTaskCommand, Result>
{
    private readonly IApplicationDbContext _context;

    public UpdateTaskCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result> Handle(UpdateTaskCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Tasks
            .Where(t => t.Id == request.Id)
            .FirstOrDefaultAsync(cancellationToken);

        if (entity == null)
        {
            return Result.Failure($"Task with ID {request.Id} was not found");
        }

        entity.Title = request.Title;
        entity.Description = request.Description;
        entity.Status = request.Status;
        entity.Priority = request.Priority;
        entity.DueDate = request.DueDate;

        entity.AddDomainEvent(new Domain.Events.TaskUpdatedEvent(entity));

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success("Task updated successfully");
    }
}
