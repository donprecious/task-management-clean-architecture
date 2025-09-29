using task_management_backend.Application.Common.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace task_management_backend.Web.Infrastructure;

public class CustomExceptionHandler : IExceptionHandler
{
    private readonly Dictionary<Type, Func<HttpContext, Exception, Task>> _exceptionHandlers;

    public CustomExceptionHandler()
    {
        // Register known exception types and handlers.
        _exceptionHandlers = new()
            {
                { typeof(ValidationException), HandleValidationException },
                { typeof(Application.Common.Exceptions.NotFoundException), HandleNotFoundException },
                { typeof(UnauthorizedAccessException), HandleUnauthorizedAccessException },
                { typeof(ForbiddenAccessException), HandleForbiddenAccessException },
            };
    }

    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        var exceptionType = exception.GetType();

        if (_exceptionHandlers.ContainsKey(exceptionType))
        {
            await _exceptionHandlers[exceptionType].Invoke(httpContext, exception);
            return true;
        }

        // Handle any unhandled exceptions
        await HandleUnhandledException(httpContext, exception);
        return true;
    }

    private async Task HandleUnhandledException(HttpContext httpContext, Exception ex)
    {
        httpContext.Response.StatusCode = StatusCodes.Status500InternalServerError;

        var result = Application.Common.Models.Result.Failure(
            "An unexpected error occurred. Please try again later.");

        await httpContext.Response.WriteAsJsonAsync(result);
    }

    private async Task HandleValidationException(HttpContext httpContext, Exception ex)
    {
        var exception = (ValidationException)ex;

        httpContext.Response.StatusCode = StatusCodes.Status400BadRequest;

        var errors = exception.Errors.SelectMany(e => e.Value).ToArray();
        var result = Application.Common.Models.Result.Failure(errors, "Validation failed");

        await httpContext.Response.WriteAsJsonAsync(result);
    }
    

    private async Task HandleNotFoundException(HttpContext httpContext, Exception ex)
    {
        var exception = (Application.Common.Exceptions.NotFoundException)ex;

        httpContext.Response.StatusCode = StatusCodes.Status404NotFound;

        var result = Application.Common.Models.Result.Failure(exception.Message);

        await httpContext.Response.WriteAsJsonAsync(result);
    }

    private async Task HandleUnauthorizedAccessException(HttpContext httpContext, Exception ex)
    {
        httpContext.Response.StatusCode = StatusCodes.Status401Unauthorized;

        var result = Application.Common.Models.Result.Failure("Unauthorized access");

        await httpContext.Response.WriteAsJsonAsync(result);
    }

    private async Task HandleForbiddenAccessException(HttpContext httpContext, Exception ex)
    {
        httpContext.Response.StatusCode = StatusCodes.Status403Forbidden;

        var result = Application.Common.Models.Result.Failure("Access forbidden");

        await httpContext.Response.WriteAsJsonAsync(result);
    }
}
