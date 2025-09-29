using task_management_backend.Application.Common.Interfaces;
using task_management_backend.Application.Common.Models;
using task_management_backend.Application.Tasks.Queries.GetTasks;

namespace task_management_backend.Application.Tasks.Queries.GetTaskById;

public record GetTaskByIdQuery(int Id) : IRequest<Result<TaskDto>>;

public class GetTaskByIdQueryHandler : IRequestHandler<GetTaskByIdQuery, Result<TaskDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public GetTaskByIdQueryHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<Result<TaskDto>> Handle(GetTaskByIdQuery request, CancellationToken cancellationToken)
    {
         var entity = await _context.Tasks
                .Where(t => t.Id == request.Id)
                .AsNoTracking()
                .ProjectTo<TaskDto>(_mapper.ConfigurationProvider)
                .FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                return Result<TaskDto>.Failure($"Task with ID {request.Id} was not found");
            }

            return Result<TaskDto>.Success(entity, "Task retrieved successfully");
    }
}
