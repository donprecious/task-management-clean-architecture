import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import {
  Task,
  TaskStatus,
  TaskPriority,
  TaskSortBy,
  SortDirection,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskFilters,
  TasksResponse,
  ApiResponse
} from '../models/task.model';
import { environment } from '../../environments/environment';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/tasks`;

  const mockTask: Task = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.PENDING,
    priority: TaskPriority.HIGH,
    dueDate: '2024-12-31T00:00:00.000Z',
    created: '2024-01-01T00:00:00.000Z',
    createdBy: 'Test User',
    lastModified: '2024-01-01T00:00:00.000Z',
    lastModifiedBy: 'Test User'
  };

  const mockTasksResponse: TasksResponse = {
    data: {
      pageData: {
        pageNumber: 1,
        pageCount: 1,
        pageSize: 10,
        hasNextPage: false,
        hasPreviousPage: false,
        firstItemOnPage: 1,
        lastItemOnPage: 1,
        totalItemCount: 1
      },
      record: [mockTask]
    },
    message: 'Success',
    succeeded: true,
    errors: []
  };

  const mockApiResponse: ApiResponse<Task> = {
    data: mockTask,
    message: 'Success',
    succeeded: true,
    errors: []
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService]
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTasks', () => {
    it('should fetch tasks successfully', () => {
      service.getTasks().subscribe(result => {
        expect(result.tasks).toEqual([mockTask]);
        expect(result.pageData).toEqual(mockTasksResponse.data.pageData);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasksResponse);
    });

    it('should apply filters as query parameters', () => {
      const filters: TaskFilters = {
        status: TaskStatus.PENDING,
        search: 'test',
        pageNumber: 2,
        pageSize: 5,
        sortBy: TaskSortBy.TITLE,
        sortDirection: SortDirection.ASCENDING
      };

      service.getTasks(filters).subscribe();

      const req = httpMock.expectOne(request => {
        return request.url === apiUrl &&
               request.params.get('status') === TaskStatus.PENDING &&
               request.params.get('search') === 'test' &&
               request.params.get('pageNumber') === '2' &&
               request.params.get('pageSize') === '5' &&
               request.params.get('sortBy') === TaskSortBy.TITLE &&
               request.params.get('sortDirection') === SortDirection.ASCENDING;
      });
      expect(req.request.method).toBe('GET');
      req.flush(mockTasksResponse);
    });

    it('should handle API error response', () => {
      const errorResponse: TasksResponse = {
        ...mockTasksResponse,
        succeeded: false,
        message: 'Server error'
      };

      service.getTasks().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toBe('Server error');
        }
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush(errorResponse);
    });

    it('should handle HTTP error', () => {
      service.getTasks().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toContain('Http failure response');
        }
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should set loading state correctly', () => {
      let loadingStates: boolean[] = [];
      service.loading$.subscribe(loading => loadingStates.push(loading));

      service.getTasks().subscribe();

      const req = httpMock.expectOne(apiUrl);
      req.flush(mockTasksResponse);

      expect(loadingStates).toEqual([false, true, false]);
    });

    it('should clear error on successful request', () => {
      let errorStates: (string | null)[] = [];
      service.error$.subscribe(error => errorStates.push(error));

      service.getTasks().subscribe();

      const req = httpMock.expectOne(apiUrl);
      req.flush(mockTasksResponse);

      expect(errorStates).toEqual([null, null]);
    });
  });

  describe('getTaskById', () => {
    it('should fetch task by id successfully', () => {
      const taskId = 1;

      service.getTaskById(taskId).subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${apiUrl}/${taskId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockApiResponse);
    });

    it('should handle task not found', () => {
      const taskId = 999;
      const errorResponse: ApiResponse<Task> = {
        data: null as any,
        message: 'Task not found',
        succeeded: false,
        errors: []
      };

      service.getTaskById(taskId).subscribe(task => {
        expect(task).toBeNull();
      });

      const req = httpMock.expectOne(`${apiUrl}/${taskId}`);
      req.flush(errorResponse);
    });

    it('should handle HTTP error and return null', () => {
      const taskId = 1;

      service.getTaskById(taskId).subscribe(task => {
        expect(task).toBeNull();
      });

      const req = httpMock.expectOne(`${apiUrl}/${taskId}`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('createTask', () => {
    it('should create task successfully', () => {
      const createRequest: CreateTaskRequest = {
        title: 'New Task',
        description: 'New Description',
        status: TaskStatus.PENDING,
        priority: TaskPriority.HIGH,
        dueDate: '2024-12-31T00:00:00.000Z'
      };

      const createResponse: ApiResponse<number> = {
        data: 1,
        message: 'Task created successfully',
        succeeded: true,
        errors: []
      };

      service.createTask(createRequest).subscribe(taskId => {
        expect(taskId).toBe(1);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createRequest);
      req.flush(createResponse);
    });

    it('should handle create task error', () => {
      const createRequest: CreateTaskRequest = {
        title: 'New Task',
        status: TaskStatus.PENDING,
        priority: TaskPriority.HIGH,
        dueDate: '2024-12-31T00:00:00.000Z'
      };

      const errorResponse: ApiResponse<number> = {
        data: 0,
        message: 'Validation failed',
        succeeded: false,
        errors: ['Title is required']
      };

      service.createTask(createRequest).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toBe('Validation failed');
        }
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush(errorResponse);
    });
  });

  describe('updateTask', () => {
    it('should update task successfully', () => {
      const updateRequest: UpdateTaskRequest = {
        id: 1,
        title: 'Updated Task',
        description: 'Updated Description',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.LOW,
        dueDate: '2024-12-31T00:00:00.000Z'
      };

      const updateResponse: ApiResponse<any> = {
        data: null,
        message: 'Task updated successfully',
        succeeded: true,
        errors: []
      };

      service.updateTask(updateRequest).subscribe(result => {
        expect(result).toBe(true);
      });

      const req = httpMock.expectOne(`${apiUrl}/${updateRequest.id}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateRequest);
      req.flush(updateResponse);
    });

    it('should handle update task error', () => {
      const updateRequest: UpdateTaskRequest = {
        id: 1,
        title: 'Updated Task',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.LOW,
        dueDate: '2024-12-31T00:00:00.000Z'
      };

      service.updateTask(updateRequest).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toContain('Http failure response');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/${updateRequest.id}`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('deleteTask', () => {
    it('should delete task successfully', () => {
      const taskId = 1;
      const deleteResponse: ApiResponse<any> = {
        data: null,
        message: 'Task deleted successfully',
        succeeded: true,
        errors: []
      };

      service.deleteTask(taskId).subscribe(result => {
        expect(result).toBe(true);
      });

      const req = httpMock.expectOne(`${apiUrl}/${taskId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(deleteResponse);
    });

    it('should handle delete task error', () => {
      const taskId = 1;
      const errorResponse: ApiResponse<any> = {
        data: null,
        message: 'Task not found',
        succeeded: false,
        errors: []
      };

      service.deleteTask(taskId).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toBe('Task not found');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/${taskId}`);
      req.flush(errorResponse);
    });
  });

  describe('generateDummyTasks', () => {
    it('should generate dummy tasks with correct structure', () => {
      const dummyTasks = service.generateDummyTasks();

      expect(dummyTasks).toBeDefined();
      expect(dummyTasks.length).toBeGreaterThan(0);

      dummyTasks.forEach(task => {
        expect(task.id).toBeDefined();
        expect(task.title).toBeDefined();
        expect(task.status).toBeDefined();
        expect(task.priority).toBeDefined();
        expect(task.dueDate).toBeDefined();
        expect(task.created).toBeDefined();
        expect(task.createdBy).toBeDefined();
        expect(task.lastModified).toBeDefined();
        expect(task.lastModifiedBy).toBeDefined();
      });
    });
  });

  describe('getDummyTasks', () => {
    it('should return dummy tasks with page data', () => {
      service.getDummyTasks().subscribe(result => {
        expect(result.tasks).toBeDefined();
        expect(result.pageData).toBeDefined();
        expect(result.tasks.length).toBeGreaterThan(0);
        expect(result.pageData.totalItemCount).toBe(result.tasks.length);
      });
    });

    it('should filter tasks by status', () => {
      const filters: TaskFilters = {
        status: TaskStatus.PENDING
      };

      service.getDummyTasks(filters).subscribe(result => {
        expect(result.tasks.every(task => task.status === TaskStatus.PENDING)).toBe(true);
      });
    });

    it('should filter tasks by search term', () => {
      const filters: TaskFilters = {
        search: 'authentication'
      };

      service.getDummyTasks(filters).subscribe(result => {
        expect(result.tasks.length).toBeGreaterThan(0);
        expect(result.tasks.every(task =>
          task.title.toLowerCase().includes('authentication') ||
          task.description?.toLowerCase().includes('authentication')
        )).toBe(true);
      });
    });

    it('should return empty array when no tasks match search', () => {
      const filters: TaskFilters = {
        search: 'nonexistent'
      };

      service.getDummyTasks(filters).subscribe(result => {
        expect(result.tasks.length).toBe(0);
        expect(result.pageData.totalItemCount).toBe(0);
      });
    });
  });

  describe('error handling', () => {
    it('should handle error with message property', () => {
      const error = { message: 'Custom error message' };
      const errorMessage = (service as any).getErrorMessage(error);
      expect(errorMessage).toBe('Custom error message');
    });

    it('should handle error with nested error message', () => {
      const error = { error: { message: 'Nested error message' } };
      const errorMessage = (service as any).getErrorMessage(error);
      expect(errorMessage).toBe('Nested error message');
    });

    it('should handle error with errors array', () => {
      const error = { error: { errors: ['Error 1', 'Error 2'] } };
      const errorMessage = (service as any).getErrorMessage(error);
      expect(errorMessage).toBe('Error 1, Error 2');
    });

    it('should handle string error', () => {
      const error = 'String error';
      const errorMessage = (service as any).getErrorMessage(error);
      expect(errorMessage).toBe('String error');
    });

    it('should handle unknown error format', () => {
      const error = { unknownProperty: 'value' };
      const errorMessage = (service as any).getErrorMessage(error);
      expect(errorMessage).toBe('An unexpected error occurred');
    });
  });

  describe('loading and error state management', () => {
    it('should emit loading state changes', () => {
      const loadingStates: boolean[] = [];
      service.loading$.subscribe(loading => loadingStates.push(loading));

      service.getTasks().subscribe();

      const req = httpMock.expectOne(apiUrl);
      req.flush(mockTasksResponse);

      expect(loadingStates).toEqual([false, true, false]);
    });

    it('should emit error state on HTTP error', () => {
      const errorStates: (string | null)[] = [];
      service.error$.subscribe(error => errorStates.push(error));

      service.getTasks().subscribe({
        next: () => fail('Should have failed'),
        error: () => {}
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(errorStates[errorStates.length - 1]).toContain('Http failure response');
    });

    it('should clear error on new request', () => {
      const errorStates: (string | null)[] = [];
      service.error$.subscribe(error => errorStates.push(error));

      // First request that fails
      service.getTasks().subscribe({
        next: () => fail('Should have failed'),
        error: () => {}
      });

      let req = httpMock.expectOne(apiUrl);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      // Second request that succeeds
      service.getTasks().subscribe();

      req = httpMock.expectOne(apiUrl);
      req.flush(mockTasksResponse);

      // Should have cleared error (null) before the successful request
      expect(errorStates).toContain(null);
    });
  });

  describe('private methods', () => {
    it('should set loading state', () => {
      const loadingStates: boolean[] = [];
      service.loading$.subscribe(loading => loadingStates.push(loading));

      (service as any).setLoading(true);
      (service as any).setLoading(false);

      expect(loadingStates).toEqual([false, true, false]);
    });

    it('should set error state', () => {
      const errorStates: (string | null)[] = [];
      service.error$.subscribe(error => errorStates.push(error));

      (service as any).setError('Test error');
      (service as any).clearError();

      expect(errorStates).toEqual([null, 'Test error', null]);
    });
  });
});
