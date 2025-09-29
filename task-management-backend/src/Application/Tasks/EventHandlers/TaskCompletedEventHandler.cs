using task_management_backend.Domain.Events;
using Microsoft.Extensions.Logging;

namespace task_management_backend.Application.Tasks.EventHandlers;

public class TaskCompletedEventHandler : INotificationHandler<TaskCompletedEvent>
{
    private readonly ILogger<TaskCompletedEventHandler> _logger;

    public TaskCompletedEventHandler(ILogger<TaskCompletedEventHandler> logger)
    {
        _logger = logger;
    }

    public System.Threading.Tasks.Task Handle(TaskCompletedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Task Completed: {TaskId} - {TaskTitle}", 
            notification.Task.Id, 
            notification.Task.Title);

        return System.Threading.Tasks.Task.CompletedTask;
    }
}
