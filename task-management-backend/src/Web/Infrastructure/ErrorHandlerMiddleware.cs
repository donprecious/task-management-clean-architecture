using System.Net;
using System.Text.Json;
using task_management_backend.Application.Common.Models;

namespace task_management_backend.Web.Infrastructure;

public class ErrorHandlerMiddleware
{
    private readonly RequestDelegate _next;
    private ILogger<ErrorHandlerMiddleware> _logger;
    public ErrorHandlerMiddleware(RequestDelegate next, ILogger<ErrorHandlerMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task Invoke(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception error)
        {
            _logger.LogError(error, " exception ");
            HttpResponse response = context.Response;
            response.ContentType = "application/json";
           
            var responseModel = Result.Failure(new string[] { error?.Message ?? "exception occured" },
                error?.Message ?? "exception occured");
            switch (error)
            {
                case BadHttpRequestException e:
                    // custom application error
                    response.StatusCode = e.StatusCode;
                    break; 
                case KeyNotFoundException e:
                    // not found error
                    response.StatusCode = (int)HttpStatusCode.NotFound;
                    break;
                case UnauthorizedAccessException e:
                    // not found error
                    response.StatusCode = (int)HttpStatusCode.Unauthorized;
                    responseModel.Message = "You are not authorized to access this resource";
                    break;
                default:
                    // unhandled error
                    responseModel.Message = "Internal server error";
                    response.StatusCode = (int)HttpStatusCode.InternalServerError;
                    break;
            }

            string result = JsonSerializer.Serialize(responseModel,
                new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase });

            await response.WriteAsync(result);
        }
    }
}
