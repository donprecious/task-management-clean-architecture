namespace task_management_backend.Application.Common.Models;

public class Result
{
    public Result()
    {
        Succeeded = false;
        Errors = Array.Empty<string>();
        Message = string.Empty;
    }

    internal Result(bool succeeded, IEnumerable<string> errors)
    {
        Succeeded = succeeded;
        Errors = errors.ToArray();
        Message = string.Empty;
    }

    public string Message { get; set; } = string.Empty;
    public bool Succeeded { get; set; }
    public object? Data { get; set; }
    public string[] Errors { get; set; } = Array.Empty<string>();

    public static Result Success()
    {
        return new Result(true, Array.Empty<string>());
    }
    
    public static Result Success(string message)
    {
        return new Result(true, Array.Empty<string>())
        {
            Message = message
        };
    }
    
    public static Result Success(object data, string message = "success")
    {
        Result result = new Result(true, Array.Empty<string>()) { Data = data, Message = message };
        return result;
    }

    public static Result Failure(IEnumerable<string> errors)
    {
        return new Result(false, errors);
    }

    public static Result Failure(IEnumerable<string> errors, string message)
    {
        return new Result(false, errors) { Message = message };
    }
    
    public static Result Failure(string message)
    {
        return new Result(false, new[] { message }) { Message = message };
    }
}

public class Result<T> : Result
{
    public Result() : base()
    {
    }

    internal Result(bool succeeded, string[] errors) : base(succeeded, errors)
    {
    }

    public new T? Data { get; set; }

    public static Result<T> Success(T data, string message = "success")
    {
        Result<T> result = new Result<T>(true, Array.Empty<string>()) { Data = data, Message = message };
        return result;
    }

    public static Result<T> Failure(string[] errors, string message)
    {
        Result<T> result = new Result<T>(false, errors) { Message = message };
        return result;
    }
    
    public new static Result<T> Failure(string message)
    {
        Result<T> result = new Result<T>(false, new[] { message }) { Message = message };
        return result;
    }
}
