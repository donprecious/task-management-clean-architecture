namespace task_management_backend.Infrastructure.IntegrationTests.Model;

public class PagedResponse2<T>
{
    public PaginationResponse PageData { get; set; } = new PaginationResponse();
    public List<T> Record { get; set; } = new List<T>();
}

public class PaginationResponse
{
    public int PageNumber { get; set; }
    public int PageCount { get; set; }
    public int PageSize { get; set; }
    public bool HasNextPage { get; set; }
    public bool HasPreviousPage { get; set; }
    public int FirstItemOnPage { get; set; }
    public int LastItemOnPage { get; set; }
    public int TotalItemCount { get; set; }
}
