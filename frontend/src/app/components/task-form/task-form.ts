import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { ToastService } from '../../services/toast.service';
import {
  Task,
  TaskStatus,
  TaskPriority,
  CreateTaskRequest,
  UpdateTaskRequest,
} from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './task-form.html',
  styleUrls: ['./task-form.scss'],
})
export class TaskFormComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  taskForm: FormGroup;
  isEditMode = false;
  taskId: number | null = null;
  loading = false;
  error: string | null = null;

  // Enums for template
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private toastService: ToastService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.taskForm = this.createForm();
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.taskId = idParam ? parseInt(idParam, 10) : null;
    this.isEditMode = !!this.taskId;

    if (this.isEditMode && this.taskId) {
      this.loadTask(this.taskId);
    }

    this.subscribeToServiceState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ],
      ],
      description: ['', [Validators.maxLength(500)]],
      priority: [TaskPriority.MEDIUM, [Validators.required]],
      status: [TaskStatus.PENDING],
      dueDate: ['', [Validators.required, this.futureDateValidator]],
    });
  }

  private futureDateValidator(control: any) {
    if (!control.value) return null;

    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return { pastDate: true };
    }

    return null;
  }

  private subscribeToServiceState(): void {
    this.taskService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => (this.loading = loading));

    this.taskService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => (this.error = error));
  }

  private loadTask(id: number): void {
    this.taskService
      .getTaskById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (task) => {
          if (task) {
            this.populateForm(task);
          } else {
            this.error = 'Task not found';
          }
        },
        error: (error) => {
          this.error = 'Failed to load task';
          console.error('Error loading task:', error);
        },
      });
  }

  private populateForm(task: Task): void {
    const dueDate = new Date(task.dueDate);
    const formattedDate = dueDate.toISOString().split('T')[0];

    this.taskForm.patchValue({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      dueDate: formattedDate,
    });
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const formValue = this.taskForm.value;

      if (this.isEditMode && this.taskId) {
        this.updateTask(formValue);
      } else {
        this.createTask(formValue);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private createTask(formValue: any): void {
    const request: CreateTaskRequest = {
      title: formValue.title,
      description: formValue.description || undefined,
      status: TaskStatus.PENDING,
      priority: formValue.priority,
      dueDate: new Date(formValue.dueDate).toISOString(),
    };

    this.taskService
      .createTask(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastService.success(
            'Task Created',
            `"${formValue.title}" has been successfully created.`
          );
          this.router.navigate(['/tasks']);
        },
        error: (error) => {
          this.toastService.error(
            'Creation Failed',
            'Failed to create the task. Please try again.'
          );
          this.error = 'Failed to create task';
          console.error('Error creating task:', error);
        },
      });
  }

  private updateTask(formValue: any): void {
    if (!this.taskId) return;

    const request: UpdateTaskRequest = {
      id: this.taskId,
      title: formValue.title,
      description: formValue.description || undefined,
      priority: formValue.priority,
      status: formValue.status,
      dueDate: new Date(formValue.dueDate).toISOString(),
    };

    this.taskService
      .updateTask(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastService.success(
            'Task Updated',
            `"${formValue.title}" has been successfully updated.`
          );
          this.router.navigate(['/tasks']);
        },
        error: (error) => {
          this.toastService.error(
            'Update Failed',
            'Failed to update the task. Please try again.'
          );
          this.error = 'Failed to update task';
          console.error('Error updating task:', error);
        },
      });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.taskForm.controls).forEach((key) => {
      const control = this.taskForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.router.navigate(['/tasks']);
  }

  getFieldError(fieldName: string): string | null {
    const field = this.taskForm.get(fieldName);

    if (field && field.touched && field.errors) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} is required`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${
          field.errors['minlength'].requiredLength
        } characters`;
      }
      if (field.errors['maxlength']) {
        return `${this.getFieldDisplayName(fieldName)} must not exceed ${
          field.errors['maxlength'].requiredLength
        } characters`;
      }
      if (field.errors['pastDate']) {
        return 'Due date must be in the future';
      }
    }

    return null;
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      title: 'Title',
      description: 'Description',
      priority: 'Priority',
      status: 'Status',
      dueDate: 'Due Date',
    };

    return displayNames[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.taskForm.get(fieldName);
    return !!(field && field.touched && field.errors);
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
}
