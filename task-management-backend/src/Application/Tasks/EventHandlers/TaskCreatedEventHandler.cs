using task_management_backend.Domain.Events;
using Microsoft.Extensions.Logging;

namespace task_management_backend.Application.Tasks.EventHandlers;

public class TaskCreatedEventHandler : INotificationHandler<TaskCreatedEvent>
{
    private readonly ILogger<TaskCreatedEventHandler> _logger;

    public TaskCreatedEventHandler(ILogger<TaskCreatedEventHandler> logger)
    {
        _logger = logger;
    }

    public System.Threading.Tasks.Task Handle(TaskCreatedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Task Created: {TaskId} - {TaskTitle}", 
            notification.Task.Id, 
            notification.Task.Title);

        return System.Threading.Tasks.Task.CompletedTask;
    }
}
