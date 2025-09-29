using task_management_backend.Domain.Common;

namespace task_management_backend.Domain.Entities;

public class Task : BaseAuditableEntity
{
    private Enums.TaskStatus _status = Enums.TaskStatus.Pending;

    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    
    public Enums.TaskStatus Status
    {
        get => _status;
        set
        {
            if (_status != value)
            {
                var oldStatus = _status;
                _status = value;
                
                if (value == Enums.TaskStatus.Completed && oldStatus != Enums.TaskStatus.Completed)
                {
                    AddDomainEvent(new TaskCompletedEvent(this));
                }
            }
        }
    }
    
    public Enums.TaskPriority Priority { get; set; } = Enums.TaskPriority.Medium;
    public DateTime DueDate { get; set; }

    public static Task Create(string title, string? description, Enums.TaskPriority priority, DateTime dueDate)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be empty", nameof(title));
        
        if (dueDate <= DateTime.UtcNow)
            throw new ArgumentException("Due date must be in the future", nameof(dueDate));

        var task = new Task
        {
            Title = title,
            Description = description,
            Priority = priority,
            DueDate = dueDate
        };

        task.AddDomainEvent(new TaskCreatedEvent(task));
        return task;
    }

    public void SoftDelete()
    {
        IsDeleted = true;
        DeletedAt = DateTimeOffset.UtcNow;
        // DeletedBy would be set by the audit interceptor
    }
}
