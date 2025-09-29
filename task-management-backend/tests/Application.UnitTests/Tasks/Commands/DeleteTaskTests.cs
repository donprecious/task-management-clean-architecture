using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using NUnit.Framework;
using task_management_backend.Application.Tasks.Commands.CreateTask;
using task_management_backend.Application.Tasks.Commands.DeleteTask;
using task_management_backend.Application.UnitTests.Common;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Application.UnitTests.Tasks.Commands;

public class DeleteTaskTests : TestBase
{
    [Test]
    public async System.Threading.Tasks.Task ShouldDeleteTask()
    {
        var context = GetInMemoryDbContext();
        var createHandler = new CreateTaskCommandHandler(context);
        var deleteHandler = new DeleteTaskCommandHandler(context);

        // Create a task first
        var createCommand = new CreateTaskCommand
        {
            Title = "Task to Delete",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var createResult = await createHandler.Handle(createCommand, CancellationToken.None);
        var taskId = createResult.Data;

        // Verify task exists
        var task = await context.Tasks.FindAsync(taskId);
        task.Should().NotBeNull();

        // Delete the task
        var deleteCommand = new DeleteTaskCommand(taskId);
        var result = await deleteHandler.Handle(deleteCommand, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeTrue();
        result.Message.Should().Be("Task deleted successfully");

        // Verify task is deleted
        var deletedTask = await context.Tasks.FindAsync(taskId);
        deletedTask.Should().NotBeNull();
        deletedTask.IsDeleted.Should().BeTrue();;
    }

    [Test]
    public async System.Threading.Tasks.Task ShouldReturnFailureForNonExistentTask()
    {
        var context = GetInMemoryDbContext();
        var handler = new DeleteTaskCommandHandler(context);

        var command = new DeleteTaskCommand(999);
        var result = await handler.Handle(command, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeFalse();
        result.Message.Should().Contain("not found");
    }

    [Test]
    public async System.Threading.Tasks.Task ShouldDecrementTaskCount()
    {
        var context = GetInMemoryDbContext();
        var createHandler = new CreateTaskCommandHandler(context);
        var deleteHandler = new DeleteTaskCommandHandler(context);

        // Get initial count
        var initialCount = await context.Tasks.CountAsync();

        // Create a task
        var createCommand = new CreateTaskCommand
        {
            Title = "Temporary Task",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var createResult = await createHandler.Handle(createCommand, CancellationToken.None);
        var taskId = createResult.Data;

        // Verify count increased
        var countAfterCreate = await context.Tasks.CountAsync();
        countAfterCreate.Should().Be(initialCount + 1);

        // Delete the task
        var deleteCommand = new DeleteTaskCommand(taskId);
        await deleteHandler.Handle(deleteCommand, CancellationToken.None);

        // Verify count decreased
        var countAfterDelete = await context.Tasks.CountAsync();
        countAfterDelete.Should().Be(initialCount);
    }
}
