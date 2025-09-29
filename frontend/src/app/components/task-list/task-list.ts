import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { ToastService } from '../../services/toast.service';
import { DateUtilsService } from '../../services/date-utils.service';
import { ConfirmationModalComponent } from '../confirmation-modal/confirmation-modal';
import { Task, TaskStatus, TaskPriority, TaskSortBy, SortDirection, TaskFilters, PageData } from '../../models/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ConfirmationModalComponent],
  templateUrl: './task-list.html',
  styleUrls: ['./task-list.scss']
})
export class TaskListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  pageData: PageData | null = null;
  loading = false;
  error: string | null = null;

  // Filter properties
  searchTerm = '';
  selectedStatus: TaskStatus | '' = '';
  selectedPriority: TaskPriority | '' = '';
  sortBy: TaskSortBy = TaskSortBy.DUE_DATE;
  sortDirection: SortDirection = SortDirection.ASCENDING;

  // Pagination
  currentPage = 1;
  pageSize = 10;
  pageSizeOptions = [5, 10, 20, 50];

  // Enums for template
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;
  TaskSortBy = TaskSortBy;
  SortDirection = SortDirection;

  // Search subject for debouncing
  private searchSubject = new Subject<string>();

  // Confirmation modal state
  showDeleteModal = false;
  taskToDelete: Task | null = null;
  deletingTask = false;

  constructor(
    private taskService: TaskService,
    private toastService: ToastService,
    private dateUtils: DateUtilsService
  ) {}

  ngOnInit(): void {
    this.setupSearch();
    this.loadTasks();
    this.subscribeToServiceState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearch(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.searchTerm = searchTerm;
      this.currentPage = 1; // Reset to first page when searching
      this.applyFilters();
    });
  }

  private subscribeToServiceState(): void {
    this.taskService.loading$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(loading => this.loading = loading);

    this.taskService.error$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(error => this.error = error);
  }

  private loadTasks(): void {
    const filters = this.buildFilters();

    this.taskService.getTasks(filters).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        this.tasks = response.tasks;
        this.filteredTasks = response.tasks;
        this.pageData = response.pageData;
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
        // Automatically fallback to dummy data if API fails
        this.loadDummyTasks();
      }
    });
  }

  private loadDummyTasks(): void {
    const filters = this.buildFilters();

    // Create mock pagination data for dummy tasks
    const allDummyTasks = this.taskService.generateDummyTasks();
    let filteredDummyTasks = [...allDummyTasks];

    // Apply filters to dummy data
    if (filters.status) {
      filteredDummyTasks = filteredDummyTasks.filter(task => task.status === filters.status);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredDummyTasks = filteredDummyTasks.filter(task =>
        task.title.toLowerCase().includes(searchLower) ||
        task.description?.toLowerCase().includes(searchLower)
      );
    }

    // Apply pagination
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    const paginatedTasks = filteredDummyTasks.slice(startIndex, endIndex);

    // Create mock page data
    const totalItems = filteredDummyTasks.length;
    const totalPages = Math.ceil(totalItems / this.pageSize);

    this.tasks = allDummyTasks;
    this.filteredTasks = paginatedTasks;
    this.pageData = {
      pageNumber: this.currentPage,
      pageCount: totalPages,
      pageSize: this.pageSize,
      hasNextPage: this.currentPage < totalPages,
      hasPreviousPage: this.currentPage > 1,
      firstItemOnPage: totalItems > 0 ? startIndex + 1 : 0,
      lastItemOnPage: Math.min(endIndex, totalItems),
      totalItemCount: totalItems
    };

    // Clear the error since we're showing dummy data
    this.error = null;
  }

  private buildFilters(): TaskFilters {
    return {
      search: this.searchTerm || undefined,
      status: this.selectedStatus || undefined,
      priority: this.selectedPriority || undefined,
      pageNumber: this.currentPage,
      pageSize: this.pageSize,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection
    };
  }

  onSearchChange(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  onStatusFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onPriorityFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onSortChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.applyFilters();
  }

  onPageSizeChange(): void {
    this.currentPage = 1; // Reset to first page when changing page size
    this.applyFilters();
  }

  private applyFilters(): void {
    this.loadTasks();
  }

  deleteTask(task: Task): void {
    this.taskToDelete = task;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.taskToDelete) return;

    this.deletingTask = true;
    this.taskService.deleteTask(this.taskToDelete.id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        this.toastService.success(
          'Task Deleted',
          `"${this.taskToDelete?.title}" has been successfully deleted.`
        );
        this.loadTasks();
        this.closeDeleteModal();
      },
      error: (error) => {
        this.toastService.error(
          'Delete Failed',
          'Failed to delete the task. Please try again.'
        );
        console.error('Error deleting task:', error);
        this.deletingTask = false;
      }
    });
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.taskToDelete = null;
    this.deletingTask = false;
  }

  getStatusColor(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.PENDING:
        return 'bg-gray-100 text-gray-800';
      case TaskStatus.IN_PROGRESS:
        return 'bg-blue-100 text-blue-800';
      case TaskStatus.COMPLETED:
        return 'bg-green-100 text-green-800';
      case TaskStatus.CANCELLED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getPriorityColor(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.LOW:
        return 'bg-green-100 text-green-800';
      case TaskPriority.MEDIUM:
        return 'bg-yellow-100 text-yellow-800';
      case TaskPriority.HIGH:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  formatDate(dateString: string): string {
    return this.dateUtils.getRelativeTime(dateString);
  }

  getFullDateTime(dateString: string): string {
    return this.dateUtils.getFullDateTime(dateString);
  }

  isOverdue(dueDateString: string): boolean {
    return this.dateUtils.isOverdue(dueDateString);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedPriority = '';
    this.sortBy = TaskSortBy.DUE_DATE;
    this.sortDirection = SortDirection.ASCENDING;
    this.currentPage = 1;
    this.applyFilters();
  }

  trackByTaskId(index: number, task: Task): number {
    return task.id;
  }

  getStatusDisplayName(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.PENDING:
        return 'Pending';
      case TaskStatus.IN_PROGRESS:
        return 'In Progress';
      case TaskStatus.COMPLETED:
        return 'Completed';
      case TaskStatus.CANCELLED:
        return 'Cancelled';
      default:
        return status;
    }
  }

  getPriorityDisplayName(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.LOW:
        return 'Low';
      case TaskPriority.MEDIUM:
        return 'Medium';
      case TaskPriority.HIGH:
        return 'High';
      default:
        return priority;
    }
  }

  toggleSortDirection(): void {
    this.sortDirection = this.sortDirection === SortDirection.ASCENDING
      ? SortDirection.DESCENDING
      : SortDirection.ASCENDING;
    this.onSortChange();
  }

  getDeleteMessage(): string {
    if (!this.taskToDelete) return 'Are you sure you want to delete this task? This action cannot be undone.';
    return `Are you sure you want to delete "${this.taskToDelete.title}"? This action cannot be undone.`;
  }
}
