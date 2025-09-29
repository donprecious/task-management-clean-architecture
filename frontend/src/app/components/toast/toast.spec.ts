import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, BehaviorSubject } from 'rxjs';
import { ToastComponent } from './toast';
import { ToastService, Toast } from '../../services/toast.service';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;
  let mockToastService: jasmine.SpyObj<ToastService>;
  let toastsSubject: BehaviorSubject<Toast[]>;

  const mockToasts: Toast[] = [
    {
      id: '1',
      type: 'success',
      title: 'Success Toast',
      message: 'Operation completed successfully',
      duration: 5000,
      dismissible: true
    },
    {
      id: '2',
      type: 'error',
      title: 'Error Toast',
      message: 'Something went wrong',
      duration: 7000,
      dismissible: true
    },
    {
      id: '3',
      type: 'warning',
      title: 'Warning Toast',
      duration: 5000,
      dismissible: false
    }
  ];

  beforeEach(async () => {
    toastsSubject = new BehaviorSubject<Toast[]>([]);

    mockToastService = jasmine.createSpyObj('ToastService', [
      'dismiss'
    ], {
      toasts$: toastsSubject.asObservable()
    });

    await TestBed.configureTestingModule({
      imports: [ToastComponent],
      providers: [
        { provide: ToastService, useValue: mockToastService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should subscribe to toasts from service', () => {
      component.ngOnInit();

      toastsSubject.next(mockToasts);

      expect(component.toasts).toEqual(mockToasts);
    });

    it('should start with empty toasts array', () => {
      component.ngOnInit();

      expect(component.toasts).toEqual([]);
    });

    it('should update toasts when service emits new values', () => {
      component.ngOnInit();

      // First emission
      toastsSubject.next([mockToasts[0]]);
      expect(component.toasts).toEqual([mockToasts[0]]);

      // Second emission
      toastsSubject.next([mockToasts[0], mockToasts[1]]);
      expect(component.toasts).toEqual([mockToasts[0], mockToasts[1]]);

      // Empty emission
      toastsSubject.next([]);
      expect(component.toasts).toEqual([]);
    });
  });

  describe('dismiss', () => {
    beforeEach(() => {
      jasmine.clock().install();
    });

    afterEach(() => {
      jasmine.clock().uninstall();
    });

    it('should add toast to dismissing set and call service dismiss after delay', () => {
      const toastId = '1';

      component.dismiss(toastId);

      expect(component.dismissingToasts.has(toastId)).toBe(true);
      expect(mockToastService.dismiss).not.toHaveBeenCalled();

      // Fast-forward time by 300ms
      jasmine.clock().tick(300);

      expect(mockToastService.dismiss).toHaveBeenCalledWith(toastId);
      expect(component.dismissingToasts.has(toastId)).toBe(false);
    });

    it('should handle multiple dismissals', () => {
      component.dismiss('1');
      component.dismiss('2');

      expect(component.dismissingToasts.has('1')).toBe(true);
      expect(component.dismissingToasts.has('2')).toBe(true);

      jasmine.clock().tick(300);

      expect(mockToastService.dismiss).toHaveBeenCalledWith('1');
      expect(mockToastService.dismiss).toHaveBeenCalledWith('2');
      expect(component.dismissingToasts.size).toBe(0);
    });
  });

  describe('getToastClasses', () => {
    const baseClasses = 'w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden';

    it('should return correct classes for success toast', () => {
      const result = component.getToastClasses('success');
      expect(result).toBe(`${baseClasses} border-l-4 border-green-400`);
    });

    it('should return correct classes for error toast', () => {
      const result = component.getToastClasses('error');
      expect(result).toBe(`${baseClasses} border-l-4 border-red-400`);
    });

    it('should return correct classes for warning toast', () => {
      const result = component.getToastClasses('warning');
      expect(result).toBe(`${baseClasses} border-l-4 border-yellow-400`);
    });

    it('should return correct classes for info toast', () => {
      const result = component.getToastClasses('info');
      expect(result).toBe(`${baseClasses} border-l-4 border-blue-400`);
    });

    it('should return default classes for unknown type', () => {
      const result = component.getToastClasses('unknown');
      expect(result).toBe(`${baseClasses} border-l-4 border-gray-400`);
    });
  });

  describe('getIconClasses', () => {
    it('should return correct icon classes for each type', () => {
      expect(component.getIconClasses('success')).toBe('text-green-400');
      expect(component.getIconClasses('error')).toBe('text-red-400');
      expect(component.getIconClasses('warning')).toBe('text-yellow-400');
      expect(component.getIconClasses('info')).toBe('text-blue-400');
      expect(component.getIconClasses('unknown')).toBe('text-gray-400');
    });
  });

  describe('getIcon', () => {
    it('should return correct SVG path for success icon', () => {
      const result = component.getIcon('success');
      expect(result).toBe('M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z');
    });

    it('should return correct SVG path for error icon', () => {
      const result = component.getIcon('error');
      expect(result).toBe('M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z');
    });

    it('should return correct SVG path for warning icon', () => {
      const result = component.getIcon('warning');
      expect(result).toBe('M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z');
    });

    it('should return correct SVG path for info icon', () => {
      const result = component.getIcon('info');
      expect(result).toBe('M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z');
    });

    it('should return default SVG path for unknown type', () => {
      const result = component.getIcon('unknown');
      expect(result).toBe('M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z');
    });
  });

  describe('trackByToastId', () => {
    it('should return toast id for tracking', () => {
      const toast = mockToasts[0];
      const result = component.trackByToastId(0, toast);
      expect(result).toBe(toast.id);
    });

    it('should work with different toasts', () => {
      expect(component.trackByToastId(0, mockToasts[0])).toBe('1');
      expect(component.trackByToastId(1, mockToasts[1])).toBe('2');
      expect(component.trackByToastId(2, mockToasts[2])).toBe('3');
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
      jasmine.clock().install();
    });

    afterEach(() => {
      jasmine.clock().uninstall();
    });

    it('should handle toast lifecycle from service to dismissal', () => {
      component.ngOnInit();

      // Service emits new toasts
      toastsSubject.next([mockToasts[0]]);
      expect(component.toasts).toEqual([mockToasts[0]]);

      // User dismisses toast
      component.dismiss('1');
      expect(component.dismissingToasts.has('1')).toBe(true);

      // Animation completes
      jasmine.clock().tick(300);
      expect(mockToastService.dismiss).toHaveBeenCalledWith('1');
      expect(component.dismissingToasts.has('1')).toBe(false);
    });

    it('should handle multiple toasts with different dismissal times', () => {
      component.ngOnInit();

      toastsSubject.next(mockToasts);
      expect(component.toasts.length).toBe(3);

      // Dismiss multiple toasts at different times
      component.dismiss('1');
      jasmine.clock().tick(100);
      component.dismiss('2');
      jasmine.clock().tick(200); // Total 300ms for first toast

      expect(mockToastService.dismiss).toHaveBeenCalledWith('1');
      expect(component.dismissingToasts.has('1')).toBe(false);
      expect(component.dismissingToasts.has('2')).toBe(true);

      jasmine.clock().tick(100); // Additional 100ms for second toast

      expect(mockToastService.dismiss).toHaveBeenCalledWith('2');
      expect(component.dismissingToasts.has('2')).toBe(false);
    });

    it('should handle service updates during dismissal animation', () => {
      component.ngOnInit();

      // Start with one toast
      toastsSubject.next([mockToasts[0]]);
      expect(component.toasts.length).toBe(1);

      // Start dismissing
      component.dismiss('1');
      expect(component.dismissingToasts.has('1')).toBe(true);

      // Service adds more toasts during dismissal
      toastsSubject.next([mockToasts[0], mockToasts[1]]);
      expect(component.toasts.length).toBe(2);

      // Complete dismissal
      jasmine.clock().tick(300);
      expect(mockToastService.dismiss).toHaveBeenCalledWith('1');
    });

    it('should handle all toast types with correct styling', () => {
      const allTypes = ['success', 'error', 'warning', 'info'];

      allTypes.forEach(type => {
        const classes = component.getToastClasses(type);
        const iconClasses = component.getIconClasses(type);
        const icon = component.getIcon(type);

        expect(classes).toContain('w-full bg-white shadow-lg');
        expect(classes).toContain(`border-${type === 'success' ? 'green' :
                                              type === 'error' ? 'red' :
                                              type === 'warning' ? 'yellow' : 'blue'}-400`);
        expect(iconClasses).toContain(`text-${type === 'success' ? 'green' :
                                                type === 'error' ? 'red' :
                                                type === 'warning' ? 'yellow' : 'blue'}-400`);
        expect(icon).toBeDefined();
        expect(icon.length).toBeGreaterThan(0);
      });
    });
  });
});
