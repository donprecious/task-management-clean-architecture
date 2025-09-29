using task_management_backend.Application.Common.Interfaces;
using task_management_backend.Application.Common.Models;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Application.Tasks.Queries.GetTasks;

public record GetTasksQuery : IRequest<Result<PagedResponse<TaskDto>>>
{
    public Domain.Enums.TaskStatus? Status { get; init; }
    public string? SearchTerm { get; init; }
    public int PageNumber { get; init; } = 1;
    public int PageSize { get; init; } = 10;
    public TaskSortBy SortBy { get; init; } = TaskSortBy.DueDate;
    public SortDirection SortDirection { get; init; } = SortDirection.Ascending;
}

public class GetTasksQueryHandler : IRequestHandler<GetTasksQuery, Result<PagedResponse<TaskDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public GetTasksQueryHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<Result<PagedResponse<TaskDto>>> Handle(GetTasksQuery request, CancellationToken cancellationToken)
    {
        // Note: No need to filter by IsDeleted anymore due to global query filter
        var query = _context.Tasks.AsQueryable();

        // Filter by status if provided
        if (request.Status.HasValue)
        {
            query = query.Where(t => t.Status == request.Status.Value);
        }

        // Filter by search term if provided with improved case-insensitive search
        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            query = query.Where(t =>
                EF.Functions.Like(t.Title, $"%{request.SearchTerm}%") ||
                (t.Description != null && EF.Functions.Like(t.Description, $"%{request.SearchTerm}%")));
        }

        // Apply sorting
        query = request.SortBy switch
        {
            TaskSortBy.Title => request.SortDirection == SortDirection.Ascending
                ? query.OrderBy(t => t.Title)
                : query.OrderByDescending(t => t.Title),
            TaskSortBy.DueDate => request.SortDirection == SortDirection.Ascending
                ? query.OrderBy(t => t.DueDate)
                : query.OrderByDescending(t => t.DueDate),
            TaskSortBy.Priority => request.SortDirection == SortDirection.Ascending
                ? query.OrderBy(t => t.Priority)
                : query.OrderByDescending(t => t.Priority),
            TaskSortBy.Status => request.SortDirection == SortDirection.Ascending
                ? query.OrderBy(t => t.Status)
                : query.OrderByDescending(t => t.Status),
            TaskSortBy.Created => request.SortDirection == SortDirection.Ascending
                ? query.OrderBy(t => t.Created)
                : query.OrderByDescending(t => t.Created),
            _ => query.OrderBy(t => t.DueDate)
        };

        // Project to DTO and paginate
        var projectedQuery = query
            .AsNoTracking()
            .ProjectTo<TaskDto>(_mapper.ConfigurationProvider);
        
        var pagedTasks = await PagedResponse<TaskDto>.Create(
            projectedQuery,
            request.PageNumber,
            request.PageSize);

        return Result<PagedResponse<TaskDto>>.Success(pagedTasks, "Tasks retrieved successfully");
    }
}
