using FluentValidation;

namespace task_management_backend.Application.Tasks.Commands.CreateTask;

public class CreateTaskCommandValidator : AbstractValidator<CreateTaskCommand>
{
    public CreateTaskCommandValidator()
    {
        RuleFor(v => v.Title)
            .NotEmpty()
            .WithMessage("Title is required.")
            .MaximumLength(200)
            .WithMessage("Title must not exceed 200 characters.");

        RuleFor(v => v.Description)
            .MaximumLength(1000)
            .WithMessage("Description must not exceed 1000 characters.");

        RuleFor(v => v.DueDate)
            .GreaterThan(DateTime.UtcNow)
            .WithMessage("Due date must be in the future.");

        RuleFor(v => v.Status)
            .IsInEnum()
            .When(a=>a.Status.HasValue)
            .WithMessage("Invalid task status.");

        RuleFor(v => v.Priority)
            .IsInEnum()
            .When(a=>a.Priority.HasValue)
            .WithMessage("Invalid task priority.");
    }
}
