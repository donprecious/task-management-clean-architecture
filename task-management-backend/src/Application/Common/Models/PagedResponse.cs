using X.PagedList;
namespace task_management_backend.Application.Common.Models;

public class PagedResponse<T>
{
    public PaginationResponse PageData { get; set; } = new PaginationResponse();
    public IPagedList<T> Record { get; set; }
    
    public PagedResponse(IPagedList<T> record)
    {
        PageData.PageNumber = record.PageNumber;
        PageData.FirstItemOnPage = record.FirstItemOnPage;
        PageData.HasNextPage = record.HasNextPage;
        PageData.HasPreviousPage = record.HasPreviousPage;
        PageData.LastItemOnPage = record.LastItemOnPage;
        PageData.PageCount = record.PageCount;
        PageData.PageSize = record.PageSize;
        PageData.TotalItemCount = record.TotalItemCount;
        Record = record;
    }

    public static async Task<PagedResponse<T>> Create(IQueryable<T> source, int pageNumber, int pageSize)
    {
        var items = await source.ToPagedListAsync(pageNumber, pageSize);
        return new PagedResponse<T>(items);
    }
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
