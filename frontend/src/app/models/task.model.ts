export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  created: string;
  createdBy: string;
  lastModified: string;
  lastModifiedBy: string;
}

export enum TaskStatus {
  PENDING = 'Pending',
  IN_PROGRESS = 'InProgress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export enum TaskPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export enum TaskSortBy {
  TITLE = 'Title',
  DUE_DATE = 'DueDate',
  PRIORITY = 'Priority',
  STATUS = 'Status',
  CREATED = 'Created'
}

export enum SortDirection {
  ASCENDING = 'Ascending',
  DESCENDING = 'Descending'
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

export interface UpdateTaskRequest {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: TaskSortBy;
  sortDirection?: SortDirection;
}

export interface PageData {
  pageNumber: number;
  pageCount: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  firstItemOnPage: number;
  lastItemOnPage: number;
  totalItemCount: number;
}

export interface TasksResponse {
  data: {
    pageData: PageData;
    record: Task[];
  };
  message: string;
  succeeded: boolean;
  errors: string[];
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  succeeded: boolean;
  errors: string[];
}
