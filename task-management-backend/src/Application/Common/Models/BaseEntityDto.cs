namespace task_management_backend.Application.Common.Models;

public class BaseEntityDto
{
    public int Id { get; set; }
    public DateTimeOffset Created { get; set; }

    public string? CreatedBy { get; set; }

    public DateTimeOffset LastModified { get; set; }

    public string? LastModifiedBy { get; set; }
}
