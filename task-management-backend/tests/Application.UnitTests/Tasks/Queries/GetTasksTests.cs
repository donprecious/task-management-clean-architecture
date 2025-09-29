using FluentAssertions;
using NUnit.Framework;
using task_management_backend.Application.Tasks.Commands.CreateTask;
using task_management_backend.Application.Tasks.Queries.GetTasks;
using task_management_backend.Application.UnitTests.Common;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Application.UnitTests.Tasks.Queries;

public class GetTasksTests : TestBase
{
    [Test]
    public async System.Threading.Tasks.Task ShouldReturnAllTasks()
    {
        var context = GetInMemoryDbContext();
        var mapper = GetMapper();
        var createHandler = new CreateTaskCommandHandler(context);
        var queryHandler = new GetTasksQueryHandler(context, mapper);

        // Create test tasks
        await createHandler.Handle(new CreateTaskCommand
        {
            Title = "Task 1",
            Status = Domain.Enums.TaskStatus.Pending,
            Priority = TaskPriority.High,
            DueDate = DateTime.UtcNow.AddDays(1)
        }, CancellationToken.None);

        await createHandler.Handle(new CreateTaskCommand
        {
            Title = "Task 2",
            Status = Domain.Enums.TaskStatus.InProgress,
            Priority = TaskPriority.Medium,
            DueDate = DateTime.UtcNow.AddDays(2)
        }, CancellationToken.None);

        var query = new GetTasksQuery();
        var result = await queryHandler.Handle(query, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Record.Should().HaveCountGreaterThanOrEqualTo(2);
    }

    [Test]
    public async System.Threading.Tasks.Task ShouldFilterByStatus()
    {
        var context = GetInMemoryDbContext();
        var mapper = GetMapper();
        var createHandler = new CreateTaskCommandHandler(context);
        var queryHandler = new GetTasksQueryHandler(context, mapper);

        // Create tasks with different statuses
        await createHandler.Handle(new CreateTaskCommand
        {
            Title = "Pending Task",
            Status = Domain.Enums.TaskStatus.Pending,
            DueDate = DateTime.UtcNow.AddDays(1)
        }, CancellationToken.None);

        await createHandler.Handle(new CreateTaskCommand
        {
            Title = "In Progress Task",
            Status = Domain.Enums.TaskStatus.InProgress,
            DueDate = DateTime.UtcNow.AddDays(2)
        }, CancellationToken.None);

        // Filter by Pending status
        var query = new GetTasksQuery { Status = Domain.Enums.TaskStatus.Pending };
        var result = await queryHandler.Handle(query, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Record.Should().OnlyContain(t => t.Status == Domain.Enums.TaskStatus.Pending);
    }

    [Test]
    public async System.Threading.Tasks.Task ShouldFilterBySearchTerm()
    {
        var context = GetInMemoryDbContext();
        var mapper = GetMapper();
        var createHandler = new CreateTaskCommandHandler(context);
        var queryHandler = new GetTasksQueryHandler(context, mapper);

        // Create tasks with different titles
        await createHandler.Handle(new CreateTaskCommand
        {
            Title = "Important Meeting",
            Description = "Quarterly review meeting",
            DueDate = DateTime.UtcNow.AddDays(1)
        }, CancellationToken.None);

        await createHandler.Handle(new CreateTaskCommand
        {
            Title = "Code Review",
            Description = "Review pull requests",
            DueDate = DateTime.UtcNow.AddDays(2)
        }, CancellationToken.None);

        // Search by title
        var query = new GetTasksQuery { SearchTerm = "Meeting" };
        var result = await queryHandler.Handle(query, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Record.Should().OnlyContain(t => t.Title.Contains("Meeting"));
    }
}
