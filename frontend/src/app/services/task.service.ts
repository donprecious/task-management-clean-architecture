import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of, catchError, map, throwError } from 'rxjs';
import { Task, TaskStatus, TaskPriority, TaskSortBy, SortDirection, CreateTaskRequest, UpdateTaskRequest, TaskFilters, TasksResponse, ApiResponse } from '../models/task.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly apiUrl = `${environment.apiUrl}/tasks`;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {}

  getTasks(filters?: TaskFilters): Observable<{ tasks: Task[], pageData: any }> {
    this.setLoading(true);
    this.clearError();

    let params = new HttpParams();

    if (filters) {
      if (filters.status) {
        params = params.set('status', filters.status);
      }
      if (filters.search) {
        params = params.set('search', filters.search);
      }
      if (filters.pageNumber) {
        params = params.set('pageNumber', filters.pageNumber.toString());
      }
      if (filters.pageSize) {
        params = params.set('pageSize', filters.pageSize.toString());
      }
      if (filters.sortBy) {
        params = params.set('sortBy', filters.sortBy);
      }
      if (filters.sortDirection) {
        params = params.set('sortDirection', filters.sortDirection);
      }
    }

    return this.http.get<TasksResponse>(this.apiUrl, { params }).pipe(
      map(response => {
        this.setLoading(false);
        if (response.succeeded) {
          return {
            tasks: response.data.record,
            pageData: response.data.pageData
          };
        } else {
          throw new Error(response.message || 'Failed to fetch tasks');
        }
      }),
      catchError(error => {
        this.setLoading(false);
        const errorMessage = this.getErrorMessage(error);
        this.setError(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  getTaskById(id: number): Observable<Task | null> {
    this.setLoading(true);
    this.clearError();

    return this.http.get<ApiResponse<Task>>(`${this.apiUrl}/${id}`).pipe(
      map(response => {
        this.setLoading(false);
        if (response.succeeded) {
          return response.data;
        } else {
          throw new Error(response.message || 'Task not found');
        }
      }),
      catchError(error => {
        this.setLoading(false);
        const errorMessage = this.getErrorMessage(error);
        this.setError(errorMessage);
        return of(null);
      })
    );
  }

  createTask(request: CreateTaskRequest): Observable<number> {
    this.setLoading(true);
    this.clearError();

    return this.http.post<ApiResponse<number>>(this.apiUrl, request).pipe(
      map(response => {
        this.setLoading(false);
        if (response.succeeded) {
          return response.data; // Returns the task ID
        } else {
          throw new Error(response.message || 'Failed to create task');
        }
      }),
      catchError(error => {
        this.setLoading(false);
        const errorMessage = this.getErrorMessage(error);
        this.setError(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  updateTask(request: UpdateTaskRequest): Observable<boolean> {
    this.setLoading(true);
    this.clearError();

    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${request.id}`, request).pipe(
      map(response => {
        this.setLoading(false);
        if (response.succeeded) {
          return true;
        } else {
          throw new Error(response.message || 'Failed to update task');
        }
      }),
      catchError(error => {
        this.setLoading(false);
        const errorMessage = this.getErrorMessage(error);
        this.setError(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  deleteTask(id: number): Observable<boolean> {
    this.setLoading(true);
    this.clearError();

    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
      map(response => {
        this.setLoading(false);
        if (response.succeeded) {
          return true;
        } else {
          throw new Error(response.message || 'Failed to delete task');
        }
      }),
      catchError(error => {
        this.setLoading(false);
        const errorMessage = this.getErrorMessage(error);
        this.setError(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }

  private setError(error: string | null): void {
    this.errorSubject.next(error);
  }

  private clearError(): void {
    this.errorSubject.next(null);
  }

  private getErrorMessage(error: any): string {
    if (error?.error?.message) {
      return error.error.message;
    }
    if (error?.error?.errors && Array.isArray(error.error.errors) && error.error.errors.length > 0) {
      return error.error.errors.join(', ');
    }
    if (error?.message) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    return 'An unexpected error occurred';
  }

  // Utility methods for dummy data (fallback when API is not available)
  generateDummyTasks(): Task[] {
    const now = new Date();
    return [
      {
        id: 1,
        title: 'Design new landing page',
        description: 'Create a modern and responsive landing page for the new product launch',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        created: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: 'System',
        lastModified: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        lastModifiedBy: 'System'
      },
      {
        id: 2,
        title: 'Implement user authentication',
        description: 'Add login and registration functionality with JWT tokens',
        status: TaskStatus.PENDING,
        priority: TaskPriority.HIGH,
        dueDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        created: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: 'System',
        lastModified: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        lastModifiedBy: 'System'
      },
      {
        id: 3,
        title: 'Write unit tests',
        description: 'Add comprehensive unit tests for the task management module',
        status: TaskStatus.PENDING,
        priority: TaskPriority.MEDIUM,
        dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        created: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: 'System',
        lastModified: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        lastModifiedBy: 'System'
      },
      {
        id: 4,
        title: 'Setup CI/CD pipeline',
        description: 'Configure automated deployment pipeline with GitHub Actions',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.MEDIUM,
        dueDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        created: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: 'System',
        lastModified: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        lastModifiedBy: 'System'
      }
    ];
  }

  // Fallback method for when API is not available
  getDummyTasks(filters?: TaskFilters): Observable<{ tasks: Task[], pageData: any }> {
    let tasks = this.generateDummyTasks();

    // Apply filters
    if (filters) {
      if (filters.status) {
        tasks = tasks.filter(task => task.status === filters.status);
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        tasks = tasks.filter(task =>
          task.title.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower)
        );
      }
    }

    const pageData = {
      pageNumber: 1,
      pageCount: 1,
      pageSize: 10,
      hasNextPage: false,
      hasPreviousPage: false,
      firstItemOnPage: 1,
      lastItemOnPage: tasks.length,
      totalItemCount: tasks.length
    };

    return of({ tasks, pageData });
  }
}
