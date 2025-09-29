using task_management_backend.Application.Common.Interfaces;
using task_management_backend.Application.Common.Models;

namespace task_management_backend.Application.Tasks.Commands.DeleteTask;

public record DeleteTaskCommand(int Id) : IRequest<Result>;

public class DeleteTaskCommandHandler : IRequestHandler<DeleteTaskCommand, Result>
{
    private readonly IApplicationDbContext _context;

    public DeleteTaskCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result> Handle(DeleteTaskCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Tasks
            .Where(t => t.Id == request.Id)
            
            .FirstOrDefaultAsync(cancellationToken);

        if (entity == null)
        {
            return Result.Failure($"Task with ID {request.Id} was not found");
        }

        entity.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success("Task deleted successfully");
    }
}
