using FluentAssertions;
using NUnit.Framework;
using task_management_backend.Application.Tasks.Commands.CreateTask;
using task_management_backend.Application.Tasks.Commands.UpdateTask;
using task_management_backend.Application.UnitTests.Common;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Application.UnitTests.Tasks.Commands;

public class UpdateTaskTests : TestBase
{
    [Test]
    public async System.Threading.Tasks.Task ShouldUpdateTask()
    {
        var context = GetInMemoryDbContext();
        var createHandler = new CreateTaskCommandHandler(context);
        var updateHandler = new UpdateTaskCommandHandler(context);

        // Create a task first
        var createCommand = new CreateTaskCommand
        {
            Title = "Original Task",
            Description = "Original Description",
            Priority = TaskPriority.Low,
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var createResult = await createHandler.Handle(createCommand, CancellationToken.None);
        var taskId = createResult.Data;

        // Update the task
        var updateCommand = new UpdateTaskCommand
        {
            Id = taskId,
            Title = "Updated Task",
            Description = "Updated Description",
            Status = Domain.Enums.TaskStatus.InProgress,
            Priority = TaskPriority.High,
            DueDate = DateTime.UtcNow.AddDays(2)
        };

        var result = await updateHandler.Handle(updateCommand, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeTrue();
        result.Message.Should().Be("Task updated successfully");

        // Verify the task was updated
        var task = await context.Tasks.FindAsync(taskId);
        task.Should().NotBeNull();
        task!.Title.Should().Be("Updated Task");
        task.Description.Should().Be("Updated Description");
        task.Status.Should().Be(Domain.Enums.TaskStatus.InProgress);
        task.Priority.Should().Be(TaskPriority.High);
    }

    [Test]
    public async System.Threading.Tasks.Task ShouldReturnFailureForNonExistentTask()
    {
        var context = GetInMemoryDbContext();
        var handler = new UpdateTaskCommandHandler(context);

        var command = new UpdateTaskCommand
        {
            Id = 999,
            Title = "Updated Task",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var result = await handler.Handle(command, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeFalse();
        result.Message.Should().Contain("not found");
    }

    [Test]
    public void ShouldValidateTitle()
    {
        var validator = new UpdateTaskCommandValidator();
        var command = new UpdateTaskCommand
        {
            Id = 1,
            Title = "", // Empty title
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var result = validator.Validate(command);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == "Title");
    }
}
