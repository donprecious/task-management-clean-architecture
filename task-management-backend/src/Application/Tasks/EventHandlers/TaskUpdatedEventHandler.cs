using task_management_backend.Domain.Events;
using Microsoft.Extensions.Logging;

namespace task_management_backend.Application.Tasks.EventHandlers;

public class TaskUpdatedEventHandler : INotificationHandler<TaskUpdatedEvent>
{
    private readonly ILogger<TaskUpdatedEventHandler> _logger;

    public TaskUpdatedEventHandler(ILogger<TaskUpdatedEventHandler> logger)
    {
        _logger = logger;
    }

    public System.Threading.Tasks.Task Handle(TaskUpdatedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Task Updated: {TaskId} - {TaskTitle} (Status: {Status})", 
            notification.Task.Id, 
            notification.Task.Title,
            notification.Task.Status);

        return System.Threading.Tasks.Task.CompletedTask;
    }
}
