using AutoMapper;
using Microsoft.Extensions.Logging;
using NSubstitute;
using task_management_backend.Application.Common.Interfaces;
using task_management_backend.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace task_management_backend.Application.UnitTests.Common;

public class TestBase
{
    protected static IApplicationDbContext GetInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        var context = new ApplicationDbContext(options);
        context.Database.EnsureCreated();
        
        return context;
    }

    protected static IMapper GetMapper()
    {
        var configuration = new MapperConfiguration(cfg =>
        {
            cfg.AddMaps(System.Reflection.Assembly.GetAssembly(typeof(task_management_backend.Application.Tasks.Commands.CreateTask.CreateTaskCommand)));
        });

        return configuration.CreateMapper();
    }

    protected static ILogger<T> GetLogger<T>()
    {
        return Substitute.For<ILogger<T>>();
    }
}
