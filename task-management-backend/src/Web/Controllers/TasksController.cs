using Microsoft.AspNetCore.Mvc;
using task_management_backend.Application.Tasks.Commands.CreateTask;
using task_management_backend.Application.Tasks.Commands.DeleteTask;
using task_management_backend.Application.Tasks.Commands.UpdateTask;
using task_management_backend.Application.Tasks.Queries.GetTaskById;
using task_management_backend.Application.Tasks.Queries.GetTasks;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Web.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly ISender _sender;

    public TasksController(ISender sender)
    {
        _sender = sender;
    }

    /// <summary>
    /// Get all tasks with optional filtering, pagination, and sorting
    /// </summary>
    /// <param name="status">Filter by task status</param>
    /// <param name="search">Search term for title or description</param>
    /// <param name="pageNumber">Page number (default: 1)</param>
    /// <param name="pageSize">Page size (default: 10, max: 100)</param>
    /// <param name="sortBy">Sort field (default: DueDate)</param>
    /// <param name="sortDirection">Sort direction (default: Ascending)</param>
    /// <returns>Paginated list of tasks</returns>
    [HttpGet]
    public async Task<IActionResult> GetTasks(
        [FromQuery] Domain.Enums.TaskStatus? status = null,
        [FromQuery] string? search = null,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] TaskSortBy sortBy = TaskSortBy.DueDate,
        [FromQuery] SortDirection sortDirection = SortDirection.Ascending)
    {
        // Validate pagination parameters
        if (pageNumber < 1) pageNumber = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100; // Limit max page size

        var result = await _sender.Send(new GetTasksQuery
        {
            Status = status,
            SearchTerm = search,
            PageNumber = pageNumber,
            PageSize = pageSize,
            SortBy = sortBy,
            SortDirection = sortDirection
        });
        
        if (!result.Succeeded)
        {
            return BadRequest(result);
        }
        
        return Ok(result);
    }

    /// <summary>
    /// Get a specific task by ID
    /// </summary>
    /// <param name="id">Task ID</param>
    /// <returns>Task details</returns>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetTaskById(int id)
    {
        var result = await _sender.Send(new GetTaskByIdQuery(id));
        
        if (!result.Succeeded)
        {
            return NotFound(result);
        }
        
        return Ok(result);
    }

    /// <summary>
    /// Create a new task
    /// </summary>
    /// <param name="command">Task creation details</param>
    /// <returns>Created task ID</returns>
    [HttpPost]
    public async Task<IActionResult> CreateTask([FromBody] CreateTaskCommand? command)
    {
        if (command == null)
        {
            var nullResult = Application.Common.Models.Result.Failure("Invalid request data. Please check your JSON format and enum values.");
            return BadRequest(nullResult);
        }

        var result = await _sender.Send(command);
        
        if (!result.Succeeded)
        {
            return BadRequest(result);
        }
        
        return CreatedAtAction(nameof(GetTaskById), new { id = result.Data }, result);
    }

    /// <summary>
    /// Update an existing task
    /// </summary>
    /// <param name="id">Task ID</param>
    /// <param name="command">Task update details</param>
    /// <returns>Update result</returns>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTask(int id, [FromBody] UpdateTaskCommand? command)
    {
        if (command == null)
        {
            var nullResult = Application.Common.Models.Result.Failure("Invalid request data. Please check your JSON format and enum values.");
            return BadRequest(nullResult);
        }

        if (id != command.Id)
        {
            var mismatchResult = Application.Common.Models.Result.Failure("ID mismatch between URL and request body");
            return BadRequest(mismatchResult);
        }

        var result = await _sender.Send(command);
        
        if (!result.Succeeded)
        {
            return BadRequest(result);
        }
        
        return Ok(result);
    }

    /// <summary>
    /// Delete a task
    /// </summary>
    /// <param name="id">Task ID</param>
    /// <returns>Delete result</returns>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var result = await _sender.Send(new DeleteTaskCommand(id));
        
        if (!result.Succeeded)
        {
            return NotFound(result);
        }
        
        return Ok(result);
    }
}
