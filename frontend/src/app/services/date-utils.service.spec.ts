import { TestBed } from '@angular/core/testing';
import { DateUtilsService } from './date-utils.service';

describe('DateUtilsService', () => {
  let service: DateUtilsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DateUtilsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getRelativeTime', () => {
    it('should return seconds ago for recent times', () => {
      const now = new Date();
      const thirtySecondsAgo = new Date(now.getTime() - 30000).toISOString();
      const result = service.getRelativeTime(thirtySecondsAgo);
      expect(result).toMatch(/\d+ secs? ago/);
    });

    it('should return minutes ago for times within an hour', () => {
      const now = new Date();
      const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60000).toISOString();
      const result = service.getRelativeTime(thirtyMinutesAgo);
      expect(result).toMatch(/\d+ mins? ago/);
    });

    it('should return hours ago for times within a day', () => {
      const now = new Date();
      const twelveHoursAgo = new Date(now.getTime() - 12 * 60 * 60000).toISOString();
      const result = service.getRelativeTime(twelveHoursAgo);
      expect(result).toMatch(/\d+ hrs? ago/);
    });

    it('should return days ago for times within 2 days', () => {
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60000).toISOString();
      const result = service.getRelativeTime(oneDayAgo);
      expect(result).toMatch(/\d+ days? ago/);
    });

    it('should return formatted date for more than 2 days ago', () => {
      const now = new Date();
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60000).toISOString();
      const result = service.getRelativeTime(threeDaysAgo);

      // Should return formatted date like "Jan 12, 2024"
      expect(result).toMatch(/^[A-Za-z]{3} \d{1,2}, \d{4}$/);
    });

    it('should handle very recent times', () => {
      const now = new Date();
      const oneSecondAgo = new Date(now.getTime() - 1000).toISOString();
      const result = service.getRelativeTime(oneSecondAgo);
      expect(result).toMatch(/\d+ secs? ago/);
    });
  });

  describe('getFullDateTime', () => {
    it('should return full formatted date and time', () => {
      const testDate = '2024-01-15T14:30:45.000Z';
      const result = service.getFullDateTime(testDate);

      // Should return something like "Monday, January 15, 2024 at 02:30:45 PM"
      expect(result).toContain('2024');
      expect(result).toContain('January');
      expect(result).toContain('15');
      // Note: Time format depends on locale, so we check for presence of time components
      expect(result).toMatch(/\d{1,2}:\d{2}:\d{2}/);
    });

    it('should handle different date formats', () => {
      const testDate = '2024-12-25T09:15:30.000Z';
      const result = service.getFullDateTime(testDate);

      expect(result).toContain('2024');
      expect(result).toContain('December');
      expect(result).toContain('25');
    });
  });

  describe('isOverdue', () => {
    it('should return true for past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const pastDate = yesterday.toISOString();

      const result = service.isOverdue(pastDate);
      expect(result).toBe(true);
    });

    it('should return false for today', () => {
      const today = new Date().toISOString();
      const result = service.isOverdue(today);
      expect(result).toBe(false);
    });

    it('should return false for future dates', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const futureDate = tomorrow.toISOString();

      const result = service.isOverdue(futureDate);
      expect(result).toBe(false);
    });

    it('should ignore time component when checking overdue status', () => {
      const today = new Date();
      const sameDayLateTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59).toISOString();
      const result = service.isOverdue(sameDayLateTime);
      expect(result).toBe(false);
    });
  });

  describe('formatDate (private method)', () => {
    it('should format date correctly', () => {
      const testDate = new Date('2024-01-15T12:00:00.000Z');
      const result = (service as any).formatDate(testDate);

      // Should return something like "Jan 15, 2024"
      expect(result).toMatch(/^[A-Za-z]{3} \d{1,2}, \d{4}$/);
      expect(result).toContain('2024');
      expect(result).toContain('15');
    });

    it('should handle different months', () => {
      const testDate = new Date('2024-12-25T12:00:00.000Z');
      const result = (service as any).formatDate(testDate);

      expect(result).toContain('Dec');
      expect(result).toContain('25');
      expect(result).toContain('2024');
    });
  });
});
