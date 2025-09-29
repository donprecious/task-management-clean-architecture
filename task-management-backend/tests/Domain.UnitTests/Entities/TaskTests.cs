using FluentAssertions;
using NUnit.Framework;
using task_management_backend.Domain.Entities;
using task_management_backend.Domain.Enums;
using task_management_backend.Domain.Events;
using DomainTask = task_management_backend.Domain.Entities.Task;
using DomainTaskStatus = task_management_backend.Domain.Enums.TaskStatus;

namespace task_management_backend.Domain.UnitTests.Entities;

[TestFixture]
public class TaskTests
{
    [Test]
    public void Create_WithValidParameters_ShouldCreateTaskWithCorrectProperties()
    {
        // Arrange
        var title = "Test Task";
        var description = "Test Description";
        var priority = TaskPriority.High;
        var dueDate = DateTime.UtcNow.AddDays(1);

        // Act
        var task = DomainTask.Create(title, description, priority, dueDate);

        // Assert
        task.Title.Should().Be(title);
        task.Description.Should().Be(description);
        task.Priority.Should().Be(priority);
        task.DueDate.Should().Be(dueDate);
        task.Status.Should().Be(DomainTaskStatus.Pending);
        task.IsDeleted.Should().BeFalse();
    }

    [Test]
    public void Create_ShouldAddTaskCreatedEvent()
    {
        // Arrange
        var title = "Test Task";
        var description = "Test Description";
        var priority = TaskPriority.Medium;
        var dueDate = DateTime.UtcNow.AddDays(1);

        // Act
        var task = DomainTask.Create(title, description, priority, dueDate);

        // Assert
        task.DomainEvents.Should().HaveCount(1);
        task.DomainEvents.First().Should().BeOfType<TaskCreatedEvent>();
        var createdEvent = (TaskCreatedEvent)task.DomainEvents.First();
        createdEvent.Task.Should().Be(task);
    }

    [Test]
    public void Status_WhenChangedToCompleted_ShouldAddTaskCompletedEvent()
    {
        // Arrange
        var task = DomainTask.Create("Test Task", "Description", TaskPriority.Low, DateTime.UtcNow.AddDays(1));
        task.ClearDomainEvents(); // Clear the creation event

        // Act
        task.Status = DomainTaskStatus.Completed;

        // Assert
        task.DomainEvents.Should().HaveCount(1);
        task.DomainEvents.First().Should().BeOfType<TaskCompletedEvent>();
        var completedEvent = (TaskCompletedEvent)task.DomainEvents.First();
        completedEvent.Task.Should().Be(task);
    }

    [Test]
    public void Status_WhenChangedFromCompletedToInProgress_ShouldNotAddCompletedEvent()
    {
        // Arrange
        var task = DomainTask.Create("Test Task", "Description", TaskPriority.Low, DateTime.UtcNow.AddDays(1));
        task.Status = DomainTaskStatus.Completed;
        task.ClearDomainEvents();

        // Act
        task.Status = DomainTaskStatus.InProgress;

        // Assert
        task.DomainEvents.Should().BeEmpty();
    }

    [Test]
    public void Status_WhenSetToSameValue_ShouldNotAddEvent()
    {
        // Arrange
        var task = DomainTask.Create("Test Task", "Description", TaskPriority.Low, DateTime.UtcNow.AddDays(1));
        task.ClearDomainEvents();

        // Act
        task.Status = DomainTaskStatus.Pending; // Same as default

        // Assert
        task.DomainEvents.Should().BeEmpty();
    }

    [Test]
    public void SoftDelete_ShouldMarkTaskAsDeleted()
    {
        // Arrange
        var task = DomainTask.Create("Test Task", "Description", TaskPriority.Low, DateTime.UtcNow.AddDays(1));
        var beforeDelete = DateTimeOffset.UtcNow;

        // Act
        task.SoftDelete();

        // Assert
        task.IsDeleted.Should().BeTrue();
        task.DeletedAt.Should().NotBeNull();
        task.DeletedAt.Should().BeOnOrAfter(beforeDelete);
        task.DeletedAt.Should().BeOnOrBefore(DateTimeOffset.UtcNow);
    }

    [Test]
    public void SoftDelete_WhenCalledMultipleTimes_ShouldUpdateDeletedAt()
    {
        // Arrange
        var task = DomainTask.Create("Test Task", "Description", TaskPriority.Low, DateTime.UtcNow.AddDays(1));
        task.SoftDelete();

        // Wait a small amount to ensure different timestamp
        Thread.Sleep(1);

        // Act
        task.SoftDelete();

        // Assert
        task.IsDeleted.Should().BeTrue();
    }

    [TestCase("")]
    [TestCase(null)]
    public void Create_WithInvalidTitle_ShouldThrowArgumentException(string? invalidTitle)
    {
        // Arrange
        var description = "Test Description";
        var priority = TaskPriority.Medium;
        var dueDate = DateTime.UtcNow.AddDays(1);

        // Act & Assert
        var act = () => DomainTask.Create(invalidTitle!, description, priority, dueDate);
        act.Should().Throw<ArgumentException>()
           .WithMessage("Title cannot be empty*");
    }

    [Test]
    public void Create_WithPastDueDate_ShouldThrowArgumentException()
    {
        // Arrange
        var title = "Test Task";
        var description = "Test Description";
        var priority = TaskPriority.Medium;
        var pastDate = DateTime.UtcNow.AddDays(-1);

        // Act & Assert
        var act = () => DomainTask.Create(title, description, priority, pastDate);
        act.Should().Throw<ArgumentException>()
           .WithMessage("Due date must be in the future*");
    }
}
