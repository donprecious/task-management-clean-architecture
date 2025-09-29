using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.VisualStudio.TestPlatform.TestHost;
using NUnit.Framework;
using task_management_backend.Application.Common.Models;
using task_management_backend.Application.Tasks.Commands.CreateTask;
using task_management_backend.Application.Tasks.Commands.UpdateTask;
using task_management_backend.Application.Tasks.Queries.GetTasks;
using task_management_backend.Domain.Enums;
using task_management_backend.Infrastructure.Data;
using PagedResponseModel = task_management_backend.Infrastructure.IntegrationTests.Model;
namespace task_management_backend.Infrastructure.IntegrationTests.Controllers;

public class TasksControllerTests
{
    private WebApplicationFactory<Program> _factory = null!;
    private HttpClient _client = null!;

    private JsonSerializerOptions  jsonSerializerOptions = new JsonSerializerOptions
    {
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase) },
    };

    [OneTimeSetUp]
    public void OneTimeSetUp()
    {
        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.UseEnvironment("Testing");
                builder.ConfigureServices(services =>
                {
                    // Remove the existing DbContext registration
                    var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<ApplicationDbContext>));
                    if (descriptor != null)
                        services.Remove(descriptor);

                    // Add InMemoryDatabase for testing
                    services.AddDbContext<ApplicationDbContext>(options =>
                    {
                        options.UseInMemoryDatabase($"TestDb_Task1");
                    });
                });
            });
        
        _client = _factory.CreateClient();
    }

    [SetUp]
    public async System.Threading.Tasks.Task SetUp()
    {
        // Reset database state before each test
        using var scope = _factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        
        // Ensure database is created
        await context.Database.EnsureDeletedAsync();
        await context.Database.EnsureCreatedAsync();
        
      
        
        // Re-seed data
        var initialiser = scope.ServiceProvider.GetRequiredService<ApplicationDbContextInitialiser>();
        await initialiser.InitialiseAsync();
        await initialiser.SeedAsync();
    }

    [Test]
    public async System.Threading.Tasks.Task GetTasks_ShouldReturnOkWithTasks()
    {
        // Act
        var response = await _client.GetAsync("/api/tasks");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<PagedResponseModel.PagedResponse2<TaskDto>>>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Record.Should().NotBeEmpty(); // Should have seeded data
        result.Data.PageData.PageNumber.Should().Be(1);
        result.Data.PageData.PageCount.Should().BeGreaterThan(0);
    }

    [Test]
    public async System.Threading.Tasks.Task GetTasks_WithStatusFilter_ShouldReturnFilteredTasks()
    {
        // Act
        var response = await _client.GetAsync("/api/tasks?status=1"); // InProgress = 1

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<PagedResponseModel.PagedResponse2<TaskDto>>>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Record.Should().OnlyContain(t => t.Status == Domain.Enums.TaskStatus.InProgress);
    }

    [Test]
    public async System.Threading.Tasks.Task GetTasks_WithSearchTerm_ShouldReturnMatchingTasks()
    {
        // Act
        var response = await _client.GetAsync("/api/tasks?search=documentation");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<PagedResponseModel.PagedResponse2<TaskDto>>>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Record.Should().OnlyContain(t =>
            t.Title.Contains("documentation", StringComparison.OrdinalIgnoreCase) ||
            (t.Description != null && t.Description.Contains("documentation", StringComparison.OrdinalIgnoreCase)));
    }

    [Test]
    public async System.Threading.Tasks.Task CreateTask_WithValidData_ShouldReturnCreated()
    {
        // Arrange
        var command = new CreateTaskCommand
        {
            Title = "Integration Test Task",
            Description = "Created via integration test",
            Priority = TaskPriority.High,
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/tasks", command);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<int>>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().BeGreaterThan(0);
        result.Message.Should().Be("Task created successfully");

        // Verify Location header
        response.Headers.Location.Should().NotBeNull();
        response.Headers.Location!.ToString().ToLower().Should().Contain($"/api/tasks/{result.Data}".ToLower());
    }

    [Test]
    public async System.Threading.Tasks.Task CreateTask_WithInvalidData_ShouldReturnBadRequest()
    {
        // Arrange
        var command = new CreateTaskCommand
        {
            Title = "", // Invalid: empty title
            DueDate = DateTime.UtcNow.AddDays(-1) // Invalid: past date
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/tasks", command);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeFalse();
        result.Message.Should().Be("Validation failed");
        result.Errors.Should().NotBeEmpty();
        result.Errors.Should().Contain(e => e.Contains("Title"));
        result.Errors.Should().Contain(e => e.Contains("Due date"));
    }

    [Test]
    public async System.Threading.Tasks.Task CreateTask_WithInvalidEnum_ShouldReturnBadRequest()
    {
        // Arrange - Send invalid JSON with bad enum value
        var invalidJson = """
        {
            "title": "Test Task",
            "status": "InvalidStatus",
            "priority": "InvalidPriority",
            "dueDate": "2024-12-31T00:00:00Z"
        }
        """;

        var content = new StringContent(invalidJson, System.Text.Encoding.UTF8, "application/json");

        // Act
        var response = await _client.PostAsync("/api/tasks", content);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        
        var responseContent = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result>(responseContent, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeFalse();
    }

    [Test]
    public async System.Threading.Tasks.Task GetTaskById_WithValidId_ShouldReturnOk()
    {
        // Arrange - Create a task first
        var createCommand = new CreateTaskCommand
        {
            Title = "Test Task for Get",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var createResponse = await _client.PostAsJsonAsync("/api/tasks", createCommand);
        var createContent = await createResponse.Content.ReadAsStringAsync();
        var createResult = JsonSerializer.Deserialize<Result<int>>(createContent, jsonSerializerOptions);

        var taskId = createResult!.Data;

        // Act
        var response = await _client.GetAsync($"/api/tasks/{taskId}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<TaskDto>>(content,jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Title.Should().Be("Test Task for Get");
    }

    [Test]
    public async System.Threading.Tasks.Task GetTaskById_WithInvalidId_ShouldReturnNotFound()
    {
        // Act
        var response = await _client.GetAsync("/api/tasks/999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeFalse();
        result.Message.Should().Contain("not found");
    }

    [Test]
    public async System.Threading.Tasks.Task UpdateTask_WithValidData_ShouldReturnOk()
    {
        // Arrange - Create a task first
        var createCommand = new CreateTaskCommand
        {
            Title = "Task to Update",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var createResponse = await _client.PostAsJsonAsync("/api/tasks", createCommand);
        var createContent = await createResponse.Content.ReadAsStringAsync();
        var createResult = JsonSerializer.Deserialize<Result<int>>(createContent, jsonSerializerOptions);

        var taskId = createResult!.Data;

        var updateCommand = new UpdateTaskCommand
        {
            Id = taskId,
            Title = "Updated Task Title",
            Description = "Updated Description",
            Status = Domain.Enums.TaskStatus.InProgress,
            Priority = TaskPriority.High,
            DueDate = DateTime.UtcNow.AddDays(2)
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/tasks/{taskId}", updateCommand);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Message.Should().Be("Task updated successfully");
    }

    [Test]
    public async System.Threading.Tasks.Task UpdateTask_WithMismatchedId_ShouldReturnBadRequest()
    {
        // Arrange
        var updateCommand = new UpdateTaskCommand
        {
            Id = 1,
            Title = "Updated Task",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        // Act - Use different ID in URL vs command
        var response = await _client.PutAsJsonAsync("/api/tasks/2", updateCommand);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeFalse();
        result.Message.Should().Contain("ID mismatch");
    }

    [Test]
    public async System.Threading.Tasks.Task DeleteTask_WithValidId_ShouldReturnOk()
    {
        // Arrange - Create a task first
        var createCommand = new CreateTaskCommand
        {
            Title = "Task to Delete",
            DueDate = DateTime.UtcNow.AddDays(1)
        };

        var createResponse = await _client.PostAsJsonAsync("/api/tasks", createCommand);
        var createContent = await createResponse.Content.ReadAsStringAsync();
        var createResult = JsonSerializer.Deserialize<Result<int>>(createContent, jsonSerializerOptions);

        var taskId = createResult!.Data;

        // Act
        var response = await _client.DeleteAsync($"/api/tasks/{taskId}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Message.Should().Be("Task deleted successfully");

        // Verify task is actually deleted
        var getResponse = await _client.GetAsync($"/api/tasks/{taskId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Test]
    public async System.Threading.Tasks.Task DeleteTask_WithInvalidId_ShouldReturnNotFound()
    {
        // Act
        var response = await _client.DeleteAsync("/api/tasks/999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeFalse();
        result.Message.Should().Contain("not found");
    }

    [Test]
    public async System.Threading.Tasks.Task GetTasks_WithPagination_ShouldReturnCorrectPage()
    {
        // Arrange - Create multiple tasks
        for (int i = 1; i <= 15; i++)
        {
            var command = new CreateTaskCommand
            {
                Title = $"Task {i}",
                DueDate = DateTime.UtcNow.AddDays(i)
            };
            await _client.PostAsJsonAsync("/api/tasks", command);
        }

        // Act - Get second page with page size 5
        var response = await _client.GetAsync("/api/tasks?pageNumber=2&pageSize=5");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<PagedResponseModel.PagedResponse2<TaskDto>>>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.PageData.PageNumber.Should().Be(2);
        result.Data.Record.Should().HaveCount(5);
        result.Data.PageData.PageCount.Should().BeGreaterThan(2);
    }

    [Test]
    public async System.Threading.Tasks.Task GetTasks_WithSorting_ShouldReturnSortedResults()
    {
        // Arrange - Create tasks with different titles
        var tasks = new[]
        {
            new CreateTaskCommand { Title = "Zebra Task", DueDate = DateTime.UtcNow.AddDays(1) },
            new CreateTaskCommand { Title = "Alpha Task", DueDate = DateTime.UtcNow.AddDays(2) },
            new CreateTaskCommand { Title = "Beta Task", DueDate = DateTime.UtcNow.AddDays(3) }
        };

        foreach (var task in tasks)
        {
            await _client.PostAsJsonAsync("/api/tasks", task);
        }

        // Act - Get tasks sorted by title ascending
        var response = await _client.GetAsync("/api/tasks?sortBy=0&sortDirection=0"); // Title, Ascending

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<PagedResponseModel.PagedResponse2<TaskDto>>>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        
        var sortedTasks = result.Data!.Record.Where(t => t.Title.Contains("Task")).ToList();
        sortedTasks.Should().HaveCountGreaterThanOrEqualTo(3);
        
        // Check if sorted correctly (Alpha should come before Beta, Beta before Zebra)
        var alphaIndex = sortedTasks.FindIndex(t => t.Title == "Alpha Task");
        var betaIndex = sortedTasks.FindIndex(t => t.Title == "Beta Task");
        var zebraIndex = sortedTasks.FindIndex(t => t.Title == "Zebra Task");
        
        alphaIndex.Should().BeLessThan(betaIndex);
        betaIndex.Should().BeLessThan(zebraIndex);
    }

    [Test]
    public async System.Threading.Tasks.Task GetTasks_WithInvalidPageSize_ShouldUseDefaultValues()
    {
        // Act - Request with invalid page size
        var response = await _client.GetAsync("/api/tasks?pageNumber=-1&pageSize=0");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var content = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<Result<PagedResponseModel.PagedResponse2<TaskDto>>>(content, jsonSerializerOptions);

        result.Should().NotBeNull();
        result!.Succeeded.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.PageData.PageNumber.Should().Be(1); // Should default to 1
    }

 
    [OneTimeTearDown]
    public void OneTimeTearDown()
    {
        _client?.Dispose();
        _factory?.Dispose();
    }
}
