import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DateUtilsService {

  constructor() {}

  getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    // If more than 2 days ago, show the actual date
    if (diffInSeconds > 2 * 24 * 60 * 60) {
      return this.formatDate(date);
    }

    // Less than 1 minute
    if (diffInSeconds < 60) {
      return diffInSeconds <= 1 ? '1 sec ago' : `${diffInSeconds} secs ago`;
    }

    // Less than 1 hour
    if (diffInSeconds < 60 * 60) {
      const minutes = Math.floor(diffInSeconds / 60);
      return minutes === 1 ? '1 min ago' : `${minutes} mins ago`;
    }

    // Less than 1 day
    if (diffInSeconds < 24 * 60 * 60) {
      const hours = Math.floor(diffInSeconds / (60 * 60));
      return hours === 1 ? '1 hr ago' : `${hours} hrs ago`;
    }

    // Less than 2 days
    const days = Math.floor(diffInSeconds / (24 * 60 * 60));
    return days === 1 ? '1 day ago' : `${days} days ago`;
  }

  getFullDateTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  private formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  isOverdue(dueDateString: string): boolean {
    const dueDate = new Date(dueDateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  }
}
