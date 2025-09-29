using task_management_backend.Application.Common.Models;

namespace task_management_backend.Application.Tasks.Queries.GetTasks;

public class TaskDto: BaseEntityDto
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Domain.Enums.TaskStatus Status { get; set; }
    public Domain.Enums.TaskPriority Priority { get; set; }
    public DateTime DueDate { get; set; }
  

    private class Mapping : Profile
    {
        public Mapping()
        {
            CreateMap<Domain.Entities.Task, TaskDto>();
        }
    }
}
