using FluentAssertions;
using NUnit.Framework;
using task_management_backend.Application.Tasks.Commands.CreateTask;
using task_management_backend.Application.UnitTests.Common;
using task_management_backend.Domain.Enums;

namespace task_management_backend.Application.UnitTests.Tasks.Commands;

public class CreateTaskTests : TestBase
{
    [Test]
    public async System.Threading.Tasks.Task ShouldCreateTask()
    {
        var context = GetInMemoryDbContext();
        var handler = new CreateTaskCommandHandler(context);

        var command = new CreateTaskCommand
        {
            Title = "Test Task",
            Description = "Test Description",
            Priority = TaskPriority.High,
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var result = await handler.Handle(command, CancellationToken.None);

        result.Should().NotBeNull();
        result.Succeeded.Should().BeTrue();
        result.Data.Should().BeGreaterThan(0);
        result.Message.Should().Be("Task created successfully");

        // Verify task was created in database
        var task = await context.Tasks.FindAsync(result.Data);
        task.Should().NotBeNull();
        task!.Title.Should().Be("Test Task");
        task.Description.Should().Be("Test Description");
        task.Priority.Should().Be(TaskPriority.High);
    }

    [Test]
    public void ShouldValidateTitle()
    {
        var validator = new CreateTaskCommandValidator();
        var command = new CreateTaskCommand
        {
            Title = "", // Empty title
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var result = validator.Validate(command);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == "Title");
    }

    [Test]
    public void ShouldValidateFutureDueDate()
    {
        var validator = new CreateTaskCommandValidator();
        var command = new CreateTaskCommand
        {
            Title = "Test Task",
            DueDate = DateTime.UtcNow.AddDays(-1) // Past date
        };

        var result = validator.Validate(command);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == "DueDate");
    }

    [Test]
    public async System.Threading.Tasks.Task ShouldSetDefaultValues()
    {
        var context = GetInMemoryDbContext();
        var handler = new CreateTaskCommandHandler(context);

        var command = new CreateTaskCommand
        {
            Title = "Test Task",
            DueDate = DateTime.UtcNow.AddDays(1)
            // Using default Status and Priority
        };

        var result = await handler.Handle(command, CancellationToken.None);
        var task = await context.Tasks.FindAsync(result.Data);

        task.Should().NotBeNull();
        task!.Status.Should().Be(Domain.Enums.TaskStatus.Pending);
        task.Priority.Should().Be(TaskPriority.Low);
        task.Title.Should().Be("Test Task");
    }
}
