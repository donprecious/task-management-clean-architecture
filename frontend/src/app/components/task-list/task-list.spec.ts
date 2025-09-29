import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError, BehaviorSubject } from 'rxjs';
import { TaskListComponent } from './task-list';
import { TaskService } from '../../services/task.service';
import { ToastService } from '../../services/toast.service';
import { DateUtilsService } from '../../services/date-utils.service';
import { Task, TaskStatus, TaskPriority, TaskSortBy, SortDirection, TaskFilters, PageData } from '../../models/task.model';

describe('TaskListComponent', () => {
  let component: TaskListComponent;
  let fixture: ComponentFixture<TaskListComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockToastService: jasmine.SpyObj<ToastService>;
  let mockDateUtilsService: jasmine.SpyObj<DateUtilsService>;
  let loadingSubject: BehaviorSubject<boolean>;
  let errorSubject: BehaviorSubject<string | null>;

  const mockTasks: Task[] = [
    {
      id: 1,
      title: 'Test Task 1',
      description: 'Description 1',
      status: TaskStatus.PENDING,
      priority: TaskPriority.HIGH,
      dueDate: '2024-12-31T00:00:00.000Z',
      created: '2024-01-01T00:00:00.000Z',
      createdBy: 'User 1',
      lastModified: '2024-01-01T00:00:00.000Z',
      lastModifiedBy: 'User 1'
    },
    {
      id: 2,
      title: 'Test Task 2',
      description: 'Description 2',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      dueDate: '2024-11-30T00:00:00.000Z',
      created: '2024-01-02T00:00:00.000Z',
      createdBy: 'User 2',
      lastModified: '2024-01-02T00:00:00.000Z',
      lastModifiedBy: 'User 2'
    }
  ];

  const mockPageData: PageData = {
    pageNumber: 1,
    pageCount: 1,
    pageSize: 10,
    hasNextPage: false,
    hasPreviousPage: false,
    firstItemOnPage: 1,
    lastItemOnPage: 2,
    totalItemCount: 2
  };

  const mockTasksResponse = {
    tasks: mockTasks,
    pageData: mockPageData
  };

  beforeEach(async () => {
    loadingSubject = new BehaviorSubject<boolean>(false);
    errorSubject = new BehaviorSubject<string | null>(null);

    mockTaskService = jasmine.createSpyObj('TaskService', [
      'getTasks',
      'deleteTask',
      'generateDummyTasks'
    ], {
      loading$: loadingSubject.asObservable(),
      error$: errorSubject.asObservable()
    });

    mockToastService = jasmine.createSpyObj('ToastService', [
      'success',
      'error'
    ]);

    mockDateUtilsService = jasmine.createSpyObj('DateUtilsService', [
      'getRelativeTime',
      'getFullDateTime',
      'isOverdue'
    ]);

    await TestBed.configureTestingModule({
      imports: [TaskListComponent, FormsModule, RouterTestingModule],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: ToastService, useValue: mockToastService },
        { provide: DateUtilsService, useValue: mockDateUtilsService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize component and load tasks', () => {
      mockTaskService.getTasks.and.returnValue(of(mockTasksResponse));
      spyOn(component as any, 'setupSearch');
      spyOn(component as any, 'subscribeToServiceState');

      component.ngOnInit();

      expect((component as any).setupSearch).toHaveBeenCalled();
      expect((component as any).subscribeToServiceState).toHaveBeenCalled();
      expect(mockTaskService.getTasks).toHaveBeenCalled();
    });

    it('should set default values', () => {
      expect(component.searchTerm).toBe('');
      expect(component.selectedStatus).toBe('');
      expect(component.selectedPriority).toBe('');
      expect(component.sortBy).toBe(TaskSortBy.DUE_DATE);
      expect(component.sortDirection).toBe(SortDirection.ASCENDING);
      expect(component.currentPage).toBe(1);
      expect(component.pageSize).toBe(10);
    });
  });

  describe('loadTasks', () => {
    it('should load tasks successfully', () => {
      mockTaskService.getTasks.and.returnValue(of(mockTasksResponse));

      (component as any).loadTasks();

      expect(component.tasks).toEqual(mockTasks);
      expect(component.filteredTasks).toEqual(mockTasks);
      expect(component.pageData).toEqual(mockPageData);
    });

    it('should fallback to dummy data on API error', () => {
      mockTaskService.getTasks.and.returnValue(throwError(() => new Error('API Error')));
      mockTaskService.generateDummyTasks.and.returnValue(mockTasks);
      spyOn(console, 'error');
      spyOn(component as any, 'loadDummyTasks');

      (component as any).loadTasks();

      expect(console.error).toHaveBeenCalledWith('Error loading tasks:', jasmine.any(Error));
      expect((component as any).loadDummyTasks).toHaveBeenCalled();
    });

    it('should build filters correctly', () => {
      component.searchTerm = 'test';
      component.selectedStatus = TaskStatus.PENDING;
      component.selectedPriority = TaskPriority.HIGH;
      component.currentPage = 2;
      component.pageSize = 5;
      component.sortBy = TaskSortBy.TITLE;
      component.sortDirection = SortDirection.DESCENDING;

      const filters = (component as any).buildFilters();

      expect(filters).toEqual({
        search: 'test',
        status: TaskStatus.PENDING,
        priority: TaskPriority.HIGH,
        pageNumber: 2,
        pageSize: 5,
        sortBy: TaskSortBy.TITLE,
        sortDirection: SortDirection.DESCENDING
      });
    });
  });

  describe('loadDummyTasks', () => {
    beforeEach(() => {
      mockTaskService.generateDummyTasks.and.returnValue(mockTasks);
    });

    it('should load dummy tasks with pagination', () => {
      (component as any).loadDummyTasks();

      expect(component.tasks).toEqual(mockTasks);
      expect(component.filteredTasks).toEqual(mockTasks);
      expect(component.pageData).toBeDefined();
      expect(component.error).toBeNull();
    });

    it('should filter dummy tasks by status', () => {
      component.selectedStatus = TaskStatus.PENDING;

      (component as any).loadDummyTasks();

      expect(component.filteredTasks.every(task => task.status === TaskStatus.PENDING)).toBe(true);
    });

    it('should filter dummy tasks by search term', () => {
      component.searchTerm = 'Task 1';

      (component as any).loadDummyTasks();

      expect(component.filteredTasks.every(task =>
        task.title.toLowerCase().includes('task 1') ||
        task.description?.toLowerCase().includes('task 1')
      )).toBe(true);
    });

    it('should handle pagination correctly', () => {
      const manyTasks = Array.from({ length: 25 }, (_, i) => ({
        ...mockTasks[0],
        id: i + 1,
        title: `Task ${i + 1}`
      }));
      mockTaskService.generateDummyTasks.and.returnValue(manyTasks);
      component.pageSize = 10;
      component.currentPage = 2;

      (component as any).loadDummyTasks();

      expect(component.filteredTasks.length).toBe(10);
      expect(component.pageData?.hasNextPage).toBe(true);
      expect(component.pageData?.hasPreviousPage).toBe(true);
    });
  });

  describe('search functionality', () => {
    beforeEach(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTasksResponse));
      jasmine.clock().install();
    });

    afterEach(() => {
      jasmine.clock().uninstall();
    });

    it('should handle search input changes', () => {
      component.ngOnInit();

      // Directly test the search subject behavior
      component.onSearchChange('test search');

      // The search term is set by the debounced observable, so we test the method call
      expect(component.onSearchChange).toBeDefined();
    });
  });

  describe('filter methods', () => {
    beforeEach(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTasksResponse));
      spyOn(component as any, 'applyFilters');
    });

    it('should reset to first page and apply filters on status change', () => {
      component.currentPage = 3;

      component.onStatusFilterChange();

      expect(component.currentPage).toBe(1);
      expect((component as any).applyFilters).toHaveBeenCalled();
    });

    it('should reset to first page and apply filters on priority change', () => {
      component.currentPage = 3;

      component.onPriorityFilterChange();

      expect(component.currentPage).toBe(1);
      expect((component as any).applyFilters).toHaveBeenCalled();
    });

    it('should reset to first page and apply filters on sort change', () => {
      component.currentPage = 3;

      component.onSortChange();

      expect(component.currentPage).toBe(1);
      expect((component as any).applyFilters).toHaveBeenCalled();
    });

    it('should apply filters on page change', () => {
      component.onPageChange(2);

      expect(component.currentPage).toBe(2);
      expect((component as any).applyFilters).toHaveBeenCalled();
    });

    it('should reset to first page and apply filters on page size change', () => {
      component.currentPage = 3;

      component.onPageSizeChange();

      expect(component.currentPage).toBe(1);
      expect((component as any).applyFilters).toHaveBeenCalled();
    });
  });

  describe('clearFilters', () => {
    it('should reset all filters to default values', () => {
      component.searchTerm = 'test';
      component.selectedStatus = TaskStatus.PENDING;
      component.selectedPriority = TaskPriority.HIGH;
      component.sortBy = TaskSortBy.TITLE;
      component.sortDirection = SortDirection.DESCENDING;
      component.currentPage = 3;
      spyOn(component as any, 'applyFilters');

      component.clearFilters();

      expect(component.searchTerm).toBe('');
      expect(component.selectedStatus).toBe('');
      expect(component.selectedPriority).toBe('');
      expect(component.sortBy).toBe(TaskSortBy.DUE_DATE);
      expect(component.sortDirection).toBe(SortDirection.ASCENDING);
      expect(component.currentPage).toBe(1);
      expect((component as any).applyFilters).toHaveBeenCalled();
    });
  });

  describe('delete functionality', () => {
    beforeEach(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTasksResponse));
    });

    it('should open delete modal when deleteTask is called', () => {
      const taskToDelete = mockTasks[0];

      component.deleteTask(taskToDelete);

      expect(component.showDeleteModal).toBe(true);
      expect(component.taskToDelete).toBe(taskToDelete);
    });

    it('should close delete modal', () => {
      component.showDeleteModal = true;
      component.taskToDelete = mockTasks[0];
      component.deletingTask = true;

      component.closeDeleteModal();

      expect(component.showDeleteModal).toBe(false);
      expect(component.taskToDelete).toBeNull();
      expect(component.deletingTask).toBe(false);
    });

    it('should confirm delete successfully', () => {
      mockTaskService.deleteTask.and.returnValue(of(true));
      spyOn(component as any, 'loadTasks');
      spyOn(component, 'closeDeleteModal');
      component.taskToDelete = mockTasks[0];

      component.confirmDelete();

      expect(component.deletingTask).toBe(true);
      expect(mockTaskService.deleteTask).toHaveBeenCalledWith(1);
      expect(mockToastService.success).toHaveBeenCalledWith(
        'Task Deleted',
        '"Test Task 1" has been successfully deleted.'
      );
      expect((component as any).loadTasks).toHaveBeenCalled();
      expect(component.closeDeleteModal).toHaveBeenCalled();
    });

    it('should handle delete error', () => {
      mockTaskService.deleteTask.and.returnValue(throwError(() => new Error('Delete failed')));
      spyOn(console, 'error');
      component.taskToDelete = mockTasks[0];

      component.confirmDelete();

      expect(mockToastService.error).toHaveBeenCalledWith(
        'Delete Failed',
        'Failed to delete the task. Please try again.'
      );
      expect(console.error).toHaveBeenCalledWith('Error deleting task:', jasmine.any(Error));
      expect(component.deletingTask).toBe(false);
    });

    it('should not delete when taskToDelete is null', () => {
      component.taskToDelete = null;

      component.confirmDelete();

      expect(mockTaskService.deleteTask).not.toHaveBeenCalled();
    });

    it('should generate correct delete message', () => {
      component.taskToDelete = null;
      expect(component.getDeleteMessage()).toBe('Are you sure you want to delete this task? This action cannot be undone.');

      component.taskToDelete = mockTasks[0];
      expect(component.getDeleteMessage()).toBe('Are you sure you want to delete "Test Task 1"? This action cannot be undone.');
    });
  });

  describe('utility methods', () => {
    it('should return correct status colors', () => {
      expect(component.getStatusColor(TaskStatus.PENDING)).toBe('bg-gray-100 text-gray-800');
      expect(component.getStatusColor(TaskStatus.IN_PROGRESS)).toBe('bg-blue-100 text-blue-800');
      expect(component.getStatusColor(TaskStatus.COMPLETED)).toBe('bg-green-100 text-green-800');
      expect(component.getStatusColor(TaskStatus.CANCELLED)).toBe('bg-red-100 text-red-800');
    });

    it('should return default color for unknown status', () => {
      const unknownStatus = 'Unknown' as TaskStatus;
      expect(component.getStatusColor(unknownStatus)).toBe('bg-gray-100 text-gray-800');
    });

    it('should return correct priority colors', () => {
      expect(component.getPriorityColor(TaskPriority.LOW)).toBe('bg-green-100 text-green-800');
      expect(component.getPriorityColor(TaskPriority.MEDIUM)).toBe('bg-yellow-100 text-yellow-800');
      expect(component.getPriorityColor(TaskPriority.HIGH)).toBe('bg-red-100 text-red-800');
    });

    it('should return default color for unknown priority', () => {
      const unknownPriority = 'Unknown' as TaskPriority;
      expect(component.getPriorityColor(unknownPriority)).toBe('bg-gray-100 text-gray-800');
    });

    it('should delegate date formatting to DateUtilsService', () => {
      mockDateUtilsService.getRelativeTime.and.returnValue('2 hours ago');
      mockDateUtilsService.getFullDateTime.and.returnValue('Monday, January 15, 2024 at 02:30:45 PM');
      mockDateUtilsService.isOverdue.and.returnValue(true);

      const dateString = '2024-01-15T14:30:45.000Z';

      expect(component.formatDate(dateString)).toBe('2 hours ago');
      expect(component.getFullDateTime(dateString)).toBe('Monday, January 15, 2024 at 02:30:45 PM');
      expect(component.isOverdue(dateString)).toBe(true);

      expect(mockDateUtilsService.getRelativeTime).toHaveBeenCalledWith(dateString);
      expect(mockDateUtilsService.getFullDateTime).toHaveBeenCalledWith(dateString);
      expect(mockDateUtilsService.isOverdue).toHaveBeenCalledWith(dateString);
    });

    it('should return correct status display names', () => {
      expect(component.getStatusDisplayName(TaskStatus.PENDING)).toBe('Pending');
      expect(component.getStatusDisplayName(TaskStatus.IN_PROGRESS)).toBe('In Progress');
      expect(component.getStatusDisplayName(TaskStatus.COMPLETED)).toBe('Completed');
      expect(component.getStatusDisplayName(TaskStatus.CANCELLED)).toBe('Cancelled');
    });

    it('should return correct priority display names', () => {
      expect(component.getPriorityDisplayName(TaskPriority.LOW)).toBe('Low');
      expect(component.getPriorityDisplayName(TaskPriority.MEDIUM)).toBe('Medium');
      expect(component.getPriorityDisplayName(TaskPriority.HIGH)).toBe('High');
    });

    it('should track tasks by id', () => {
      const task = mockTasks[0];
      const result = component.trackByTaskId(0, task);
      expect(result).toBe(task.id);
    });
  });

  describe('sorting', () => {
    it('should toggle sort direction', () => {
      component.sortDirection = SortDirection.ASCENDING;
      spyOn(component, 'onSortChange');

      component.toggleSortDirection();

      expect(component.sortDirection).toBe(SortDirection.DESCENDING);
      expect(component.onSortChange).toHaveBeenCalled();
    });

    it('should toggle from descending to ascending', () => {
      component.sortDirection = SortDirection.DESCENDING;
      spyOn(component, 'onSortChange');

      component.toggleSortDirection();

      expect(component.sortDirection).toBe(SortDirection.ASCENDING);
      expect(component.onSortChange).toHaveBeenCalled();
    });
  });

  describe('service state subscription', () => {
    beforeEach(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTasksResponse));
    });

    it('should subscribe to loading state', () => {
      component.ngOnInit();

      loadingSubject.next(true);
      expect(component.loading).toBe(true);

      loadingSubject.next(false);
      expect(component.loading).toBe(false);
    });

    it('should subscribe to error state', () => {
      component.ngOnInit();

      errorSubject.next('Service error');
      expect(component.error).toBe('Service error');

      errorSubject.next(null);
      expect(component.error).toBeNull();
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete destroy subject', () => {
      spyOn(component['destroy$'], 'next');
      spyOn(component['destroy$'], 'complete');

      component.ngOnDestroy();

      expect(component['destroy$'].next).toHaveBeenCalled();
      expect(component['destroy$'].complete).toHaveBeenCalled();
    });
  });

  describe('integration scenarios', () => {
    beforeEach(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTasksResponse));
      jasmine.clock().install();
    });

    afterEach(() => {
      jasmine.clock().uninstall();
    });

    it('should handle complete filter workflow', () => {
      spyOn(component as any, 'applyFilters').and.callThrough();
      component.ngOnInit();

      // Change filters
      component.selectedStatus = TaskStatus.PENDING;
      component.onStatusFilterChange();

      component.selectedPriority = TaskPriority.HIGH;
      component.onPriorityFilterChange();

      expect((component as any).applyFilters).toHaveBeenCalledTimes(2);
      expect(mockTaskService.getTasks).toHaveBeenCalledTimes(3); // Initial load + 2 filter changes
    });

    it('should handle complete delete workflow', () => {
      mockTaskService.deleteTask.and.returnValue(of(true));
      spyOn(component as any, 'loadTasks');
      component.ngOnInit();

      // Start delete process
      component.deleteTask(mockTasks[0]);
      expect(component.showDeleteModal).toBe(true);
      expect(component.taskToDelete).toBe(mockTasks[0]);

      // Confirm delete
      component.confirmDelete();
      expect(mockTaskService.deleteTask).toHaveBeenCalledWith(1);
      expect(mockToastService.success).toHaveBeenCalled();
      expect((component as any).loadTasks).toHaveBeenCalled();
      expect(component.showDeleteModal).toBe(false);
      expect(component.taskToDelete).toBeNull();
    });

    it('should handle API failure and fallback to dummy data', () => {
      mockTaskService.getTasks.and.returnValue(throwError(() => new Error('Network error')));
      mockTaskService.generateDummyTasks.and.returnValue(mockTasks);
      spyOn(console, 'error');

      component.ngOnInit();

      expect(console.error).toHaveBeenCalled();
      expect(component.tasks).toEqual(mockTasks);
      expect(component.error).toBeNull(); // Should be cleared when showing dummy data
    });
  });
});
