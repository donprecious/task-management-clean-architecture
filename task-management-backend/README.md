# Task Management Backend API

A comprehensive, production-ready task management backend API built with .NET 9, implementing Clean Architecture principles and modern development practices.

## 🏗️ Architecture Overview

This project follows **Clean Architecture** principles with clear separation of concerns across four main layers:

```
┌─────────────────────────────────────────────────────────────┐
│                        Web Layer                            │
│  Controllers, Middleware, Configuration, API Endpoints     │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                   Application Layer                         │
│     Commands, Queries, Handlers, DTOs, Validators          │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                 Infrastructure Layer                        │
│    Data Access, External Services, Configurations          │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                    Domain Layer                             │
│      Entities, Value Objects, Domain Events, Enums         │
└─────────────────────────────────────────────────────────────┘
```

### Layer Responsibilities

#### 🎯 **Domain Layer** (`src/Domain/`)
- **Entities**: Core business objects with behavior ([`Task`](src/Domain/Entities/Task.cs))
- **Enums**: Business constants ([`TaskStatus`](src/Domain/Enums/TaskStatus.cs), [`TaskPriority`](src/Domain/Enums/TaskPriority.cs))
- **Events**: Domain events for business logic ([`TaskCreatedEvent`](src/Domain/Events/TaskCreatedEvent.cs))
- **Base Classes**: Common entity infrastructure ([`BaseAuditableEntity`](src/Domain/Common/BaseAuditableEntity.cs))

#### 🔧 **Application Layer** (`src/Application/`)
- **Commands**: Write operations ([`CreateTaskCommand`](src/Application/Tasks/Commands/CreateTask/CreateTask.cs))
- **Queries**: Read operations ([`GetTasksQuery`](src/Application/Tasks/Queries/GetTasks/GetTasks.cs))
- **Handlers**: Business logic implementation using MediatR
- **DTOs**: Data transfer objects ([`TaskDto`](src/Application/Tasks/Queries/GetTasks/TaskDto.cs))
- **Validators**: Input validation using FluentValidation

#### 🗄️ **Infrastructure Layer** (`src/Infrastructure/`)
- **Data Access**: Entity Framework Core implementation
- **Database Context**: [`ApplicationDbContext`](src/Infrastructure/Data/ApplicationDbContext.cs)
- **Configurations**: Entity configurations and mappings
- **Extensions**: Global query filters and utilities

#### 🌐 **Web Layer** (`src/Web/`)
- **Controllers**: API endpoints ([`TasksController`](src/Web/Controllers/TasksController.cs))
- **Middleware**: Exception handling, logging
- **Configuration**: Dependency injection, services setup

## 🎨 Design Patterns & Principles

### 1. **CQRS (Command Query Responsibility Segregation)**
- **Commands**: Handle write operations (Create, Update, Delete)
- **Queries**: Handle read operations (Get, List, Search)
- **Separation**: Different models for reading and writing operations

```csharp
// Command Example
public record CreateTaskCommand : IRequest<Result<int>>
{
    public string Title { get; init; } = string.Empty;
    public TaskPriority Priority { get; init; } = TaskPriority.Medium;
    public DateTime DueDate { get; init; }
}

// Query Example  
public record GetTasksQuery : IRequest<Result<PagedResponse<TaskDto>>>
{
    public TaskStatus? Status { get; init; }
    public string? SearchTerm { get; init; }
    public int PageNumber { get; init; } = 1;
    public int PageSize { get; init; } = 10;
}
```

### 2. **Domain-Driven Design (DDD)**
- **Rich Domain Models**: Entities with behavior, not just data
- **Domain Events**: Business events for cross-cutting concerns
- **Factory Methods**: Controlled entity creation with validation

```csharp
public class Task : BaseAuditableEntity
{
    public static Task Create(string title, string? description, TaskPriority priority, DateTime dueDate)
    {
        // Domain validation
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be empty", nameof(title));
        
        var task = new Task { /* ... */ };
        task.AddDomainEvent(new TaskCreatedEvent(task));
        return task;
    }
}
```

### 3. **Repository Pattern with EF Core**
- **DbContext as Repository**: Direct EF Core usage in handlers
- **Global Query Filters**: Automatic soft delete filtering
- **Specification Pattern**: Complex query building

### 4. **Result Pattern**
- **Consistent Response**: Standardized API responses
- **Error Handling**: Structured error information
- **Success/Failure**: Clear operation outcomes

```csharp
public class Result<T>
{
    public bool Succeeded { get; set; }
    public T? Data { get; set; }
    public string Message { get; set; } = string.Empty;
    public List<string> Errors { get; set; } = new();
}
```

## 🚀 Key Features

### ✅ **Core Functionality**
- **CRUD Operations**: Create, Read, Update, Delete tasks
- **Task Management**: Title, description, priority, due date, status
- **Data Validation**: Comprehensive input validation
- **Error Handling**: Structured error responses

### 📄 **Advanced Pagination & Search**
- **X.PagedList Integration**: Efficient pagination with metadata
- **Sorting Support**: Multiple sort fields and directions
- **Search Functionality**: Case-insensitive search across title and description
- **Filtering**: Filter by status, priority, and other criteria

```csharp
// Pagination Response
public class PagedResponse<T>
{
    public PaginationResponse PageData { get; set; }
    public IPagedList<T> Record { get; set; }
}
```

### 🗑️ **Soft Delete Implementation**
- **Global Query Filter**: Automatic exclusion of deleted records
- **Audit Trail**: Track deletion timestamp and user
- **Data Integrity**: Preserve data for compliance and recovery

```csharp
// Global filter in DbContext
protected override void OnModelCreating(ModelBuilder builder)
{
    builder.ApplyGlobalFilters<bool>("IsDeleted", false);
}
```

### 🔒 **Production-Ready Features**

#### **Security & Performance**
- **CORS Configuration**: Cross-origin resource sharing
- **Rate Limiting**: Request throttling (100 requests/minute)
- **API Versioning**: Version management with multiple readers
- **Input Validation**: FluentValidation integration

#### **Monitoring & Observability**
- **Health Checks**: Database connectivity monitoring
- **Structured Logging**: Comprehensive logging configuration
- **Exception Handling**: Global exception middleware
- **API Documentation**: Enhanced Swagger/OpenAPI specs

#### **Data Management**
- **Entity Framework Core**: Modern ORM with migrations
- **Database Seeding**: Initial data population
- **Connection Resilience**: Retry policies and error handling

## 🧪 Testing Strategy

### **Multi-Layer Testing Approach**

#### **Unit Tests** (`tests/Domain.UnitTests/`)
- **Domain Logic**: Entity behavior and business rules
- **Validation**: Input validation and constraints
- **Domain Events**: Event firing and handling

```csharp
[Test]
public void Create_WithValidParameters_ShouldCreateTaskWithCorrectProperties()
{
    // Arrange, Act, Assert pattern
    var task = DomainTask.Create("Test Task", "Description", TaskPriority.High, DateTime.UtcNow.AddDays(1));
    
    task.Title.Should().Be("Test Task");
    task.Status.Should().Be(DomainTaskStatus.Pending);
}
```

#### **Integration Tests** (`tests/Infrastructure.IntegrationTests/`)
- **API Endpoints**: Full HTTP request/response testing
- **Database Integration**: Real database operations
- **End-to-End Scenarios**: Complete user workflows

```csharp
[Test]
public async Task GetTasks_WithPagination_ShouldReturnCorrectPage()
{
    // Test pagination functionality
    var response = await _client.GetAsync("/api/tasks?pageNumber=2&pageSize=5");
    var result = JsonSerializer.Deserialize<Result<PagedResponse<TaskDto>>>(content);
    
    result.Data.PageData.PageNumber.Should().Be(2);
}
```

## 📊 API Endpoints

### **Task Management**
```http
GET    /api/tasks              # Get paginated tasks with filtering/sorting
GET    /api/tasks/{id}         # Get specific task
POST   /api/tasks              # Create new task
PUT    /api/tasks/{id}         # Update existing task
DELETE /api/tasks/{id}         # Soft delete task
```

### **Query Parameters**
```http
GET /api/tasks?status=1&search=meeting&pageNumber=1&pageSize=10&sortBy=DueDate&sortDirection=Ascending
```

### **Health & Monitoring**
```http
GET /health                    # Health check endpoint
GET /swagger                   # API documentation
```

## 🛠️ Technology Stack

### **Core Framework**
- **.NET 9**: Latest .NET framework
- **ASP.NET Core**: Web API framework
- **Entity Framework Core**: ORM with InMemory provider
- **SQLite**: Lightweight database for development

### **Libraries & Packages**
- **MediatR**: CQRS implementation
- **FluentValidation**: Input validation
- **AutoMapper**: Object mapping
- **X.PagedList**: Pagination support
- **FluentAssertions**: Test assertions
- **NUnit**: Testing framework

### **Production Features**
- **Swagger/OpenAPI**: API documentation
- **CORS**: Cross-origin support
- **Rate Limiting**: Request throttling
- **Health Checks**: Monitoring endpoints

## 🚀 Getting Started

### **Prerequisites**
- .NET 9 SDK
- Visual Studio 2022 or VS Code
- Git

### **Installation**
```bash
# Clone the repository
git clone <repository-url>
cd task-management-backend

# Restore dependencies
dotnet restore

# Build the solution
dotnet build

# Run the application
cd src/Web
dotnet run
```

### **Development**
```bash
# Run with hot reload
dotnet watch run

# Run tests
dotnet test

# Generate migration (if needed)
dotnet ef migrations add InitialCreate
```

### **API Access**
- **Application**: https://localhost:5001
- **Swagger UI**: https://localhost:5001/swagger
- **Health Check**: https://localhost:5001/health

## 📝 Configuration

### **Database**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=app.db"
  }
}
```

### **CORS**
```json
{
  "AllowedOrigins": [
    "http://localhost:4200",
    "https://localhost:4200"
  ]
}
```

### **Logging**
```json
{
  "Serilog": {
    "MinimumLevel": "Information",
    "WriteTo": [
      { "Name": "Console" },
      { "Name": "File", "Args": { "path": "logs/log-.txt" } }
    ]
  }
}
```

## 🔄 Development Workflow

### **Adding New Features**
1. **Domain**: Define entities, enums, events
2. **Application**: Create commands/queries with handlers
3. **Infrastructure**: Add data configurations if needed
4. **Web**: Expose API endpoints
5. **Tests**: Add unit and integration tests

### **Code Quality**
- **EditorConfig**: Consistent code formatting
- **FluentValidation**: Input validation
- **Exception Handling**: Structured error responses
- **Logging**: Comprehensive application logging

## 📚 Additional Resources

- **Clean Architecture**: [Microsoft Documentation](https://docs.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures)
- **CQRS Pattern**: [Martin Fowler's CQRS](https://martinfowler.com/bliki/CQRS.html)
- **Domain-Driven Design**: [DDD Reference](https://domainlanguage.com/ddd/)
- **ASP.NET Core**: [Official Documentation](https://docs.microsoft.com/en-us/aspnet/core/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement changes with tests
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
