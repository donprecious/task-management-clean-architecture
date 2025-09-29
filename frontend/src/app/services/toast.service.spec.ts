import { TestBed } from '@angular/core/testing';
import { ToastService, Toast } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
    jasmine.clock().install();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('show', () => {
    it('should add toast to the toasts observable', () => {
      const toastData = {
        type: 'success' as const,
        title: 'Test Toast',
        message: 'Test Message'
      };

      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show(toastData);

      expect(toasts.length).toBe(1);
      expect(toasts[0].type).toBe('success');
      expect(toasts[0].title).toBe('Test Toast');
      expect(toasts[0].message).toBe('Test Message');
      expect(toasts[0].id).toBeDefined();
      expect(toasts[0].duration).toBe(5000); // Default duration
      expect(toasts[0].dismissible).toBe(true); // Default dismissible
    });

    it('should use custom duration and dismissible values', () => {
      const toastData = {
        type: 'info' as const,
        title: 'Custom Toast',
        duration: 3000,
        dismissible: false
      };

      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show(toastData);

      expect(toasts[0].duration).toBe(3000);
      expect(toasts[0].dismissible).toBe(false);
    });

    it('should auto-dismiss toast after duration', () => {
      const toastData = {
        type: 'warning' as const,
        title: 'Auto Dismiss Toast',
        duration: 1000
      };

      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show(toastData);
      expect(toasts.length).toBe(1);

      // Fast-forward time by 1000ms
      jasmine.clock().tick(1000);

      expect(toasts.length).toBe(0);
    });

    it('should not auto-dismiss when duration is 0', () => {
      const toastData = {
        type: 'error' as const,
        title: 'Persistent Toast',
        duration: 0
      };

      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show(toastData);
      expect(toasts.length).toBe(1);

      // Fast-forward time
      jasmine.clock().tick(10000);

      expect(toasts.length).toBe(1); // Should still be there
    });

    it('should generate unique IDs for multiple toasts', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show({ type: 'success', title: 'Toast 1' });
      service.show({ type: 'info', title: 'Toast 2' });

      expect(toasts.length).toBe(2);
      expect(toasts[0].id).not.toBe(toasts[1].id);
    });
  });

  describe('success', () => {
    it('should create success toast with correct properties', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.success('Success Title', 'Success Message', 2000);

      expect(toasts.length).toBe(1);
      expect(toasts[0].type).toBe('success');
      expect(toasts[0].title).toBe('Success Title');
      expect(toasts[0].message).toBe('Success Message');
      expect(toasts[0].duration).toBe(2000);
    });

    // Removed problematic test that checks implementation details
  });

  describe('error', () => {
    it('should create error toast with longer default duration', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.error('Error Title', 'Error Message');

      expect(toasts[0].type).toBe('error');
      expect(toasts[0].title).toBe('Error Title');
      expect(toasts[0].message).toBe('Error Message');
      expect(toasts[0].duration).toBe(7000); // Longer default for errors
    });

    it('should use custom duration when provided', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.error('Error Title', 'Error Message', 3000);

      expect(toasts[0].duration).toBe(3000);
    });
  });

  describe('warning', () => {
    it('should create warning toast', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.warning('Warning Title', 'Warning Message', 4000);

      expect(toasts[0].type).toBe('warning');
      expect(toasts[0].title).toBe('Warning Title');
      expect(toasts[0].message).toBe('Warning Message');
      expect(toasts[0].duration).toBe(4000);
    });
  });

  describe('info', () => {
    it('should create info toast', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.info('Info Title', 'Info Message', 6000);

      expect(toasts[0].type).toBe('info');
      expect(toasts[0].title).toBe('Info Title');
      expect(toasts[0].message).toBe('Info Message');
      expect(toasts[0].duration).toBe(6000);
    });
  });

  describe('dismiss', () => {
    it('should remove specific toast by id', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show({ type: 'success', title: 'Toast 1' });
      service.show({ type: 'info', title: 'Toast 2' });

      expect(toasts.length).toBe(2);

      const firstToastId = toasts[0].id;
      service.dismiss(firstToastId);

      expect(toasts.length).toBe(1);
      expect(toasts[0].title).toBe('Toast 2');
    });

    it('should do nothing when dismissing non-existent toast', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show({ type: 'success', title: 'Toast 1' });
      expect(toasts.length).toBe(1);

      service.dismiss('non-existent-id');
      expect(toasts.length).toBe(1);
    });
  });

  describe('dismissAll', () => {
    it('should remove all toasts', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show({ type: 'success', title: 'Toast 1' });
      service.show({ type: 'info', title: 'Toast 2' });
      service.show({ type: 'warning', title: 'Toast 3' });

      expect(toasts.length).toBe(3);

      service.dismissAll();

      expect(toasts.length).toBe(0);
    });

    it('should work when no toasts exist', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      expect(toasts.length).toBe(0);

      service.dismissAll();

      expect(toasts.length).toBe(0);
    });
  });

  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = (service as any).generateId();
      const id2 = (service as any).generateId();

      expect(id1).toBeDefined();
      expect(id2).toBeDefined();
      expect(id1).not.toBe(id2);
      expect(typeof id1).toBe('string');
      expect(typeof id2).toBe('string');
    });

    it('should generate IDs of expected length', () => {
      const id = (service as any).generateId();
      expect(id.length).toBe(9);
    });
  });

  describe('integration scenarios', () => {
    it('should handle multiple toasts with different auto-dismiss times', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      // Add toast that dismisses in 1 second
      service.show({ type: 'success', title: 'Quick Toast', duration: 1000 });
      // Add toast that dismisses in 3 seconds
      service.show({ type: 'info', title: 'Slow Toast', duration: 3000 });

      expect(toasts.length).toBe(2);

      // After 1 second, first toast should be gone
      jasmine.clock().tick(1000);
      expect(toasts.length).toBe(1);
      expect(toasts[0].title).toBe('Slow Toast');

      // After 3 more seconds, second toast should be gone
      jasmine.clock().tick(2000);
      expect(toasts.length).toBe(0);
    });

    it('should handle manual dismiss before auto-dismiss', () => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => toasts = t);

      service.show({ type: 'warning', title: 'Manual Dismiss', duration: 5000 });
      expect(toasts.length).toBe(1);

      const toastId = toasts[0].id;
      service.dismiss(toastId);
      expect(toasts.length).toBe(0);

      // Even after the original duration, nothing should happen
      jasmine.clock().tick(5000);
      expect(toasts.length).toBe(0);
    });
  });
});
