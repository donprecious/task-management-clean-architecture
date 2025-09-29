using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using task_management_backend.Application.Common.Models;

namespace task_management_backend.Web.Infrastructure;

public class ValidateModelAttribute: ActionFilterAttribute
{
    public override void  OnActionExecuting(ActionExecutingContext context)
    {
       
        if (!context.ModelState.IsValid)
        {
            var errors = context.ModelState
                .Where(e => e.Value?.Errors.Count > 0)
                .ToDictionary(
                    kvp => kvp.Key,
                    kvp => kvp.Value?.Errors.Select(e => e.ErrorMessage).ToArray()
                );
            var errorItems = errors.Select(a => new 
            {
                a.Key,
                a.Value
            }).ToList();
            var result = Result.Failure(errorItems.SelectMany(a=>a?.Value?.Select(c=>c).ToList() ?? []), "one or more validation error occurred");
            context.Result = new BadRequestObjectResult(result);
        }
    }
    
}
