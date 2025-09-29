using task_management_backend.Infrastructure.Data;
using task_management_backend.Web;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.AddApplicationServices();
builder.AddInfrastructureServices();
builder.AddWebServices();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    await app.InitialiseDatabaseAsync();
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Task Management API v1");
        c.RoutePrefix = string.Empty; // Set Swagger UI at the app's root
    });
}
else
{
    // Initialize database in production
    await app.InitialiseDatabaseAsync();
    
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

// Use CORS
app.UseCors("DefaultPolicy");

// Use rate limiting
app.UseRateLimiter();

app.UseHealthChecks("/health");

// Only use HTTPS redirection in development with proper certificates
if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseMiddleware<ErrorHandlerMiddleware>();
app.UseExceptionHandler(options => { });

app.UseRouting();

app.MapControllers();

app.Run();

public partial class Program { }
