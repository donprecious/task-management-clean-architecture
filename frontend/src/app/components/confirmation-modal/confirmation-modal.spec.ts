import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventEmitter } from '@angular/core';
import { ConfirmationModalComponent } from './confirmation-modal';

describe('ConfirmationModalComponent', () => {
  let component: ConfirmationModalComponent;
  let fixture: ComponentFixture<ConfirmationModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmationModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('default values', () => {
    it('should have correct default input values', () => {
      expect(component.isOpen).toBe(false);
      expect(component.title).toBe('Confirm Action');
      expect(component.message).toBe('Are you sure you want to proceed?');
      expect(component.confirmText).toBe('Confirm');
      expect(component.cancelText).toBe('Cancel');
      expect(component.confirmButtonClass).toBe('bg-red-600 hover:bg-red-700 focus:ring-red-500');
      expect(component.loading).toBe(false);
    });
  });

  describe('input properties', () => {
    it('should accept custom input values', () => {
      component.isOpen = true;
      component.title = 'Delete Task';
      component.message = 'Are you sure you want to delete this task?';
      component.confirmText = 'Delete';
      component.cancelText = 'Keep';
      component.confirmButtonClass = 'bg-blue-600 hover:bg-blue-700';
      component.loading = true;

      fixture.detectChanges();

      expect(component.isOpen).toBe(true);
      expect(component.title).toBe('Delete Task');
      expect(component.message).toBe('Are you sure you want to delete this task?');
      expect(component.confirmText).toBe('Delete');
      expect(component.cancelText).toBe('Keep');
      expect(component.confirmButtonClass).toBe('bg-blue-600 hover:bg-blue-700');
      expect(component.loading).toBe(true);
    });
  });

  describe('onConfirm', () => {
    it('should emit confirm event when not loading', () => {
      spyOn(component.confirm, 'emit');
      component.loading = false;

      component.onConfirm();

      expect(component.confirm.emit).toHaveBeenCalled();
    });

    it('should not emit confirm event when loading', () => {
      spyOn(component.confirm, 'emit');
      component.loading = true;

      component.onConfirm();

      expect(component.confirm.emit).not.toHaveBeenCalled();
    });
  });

  describe('onCancel', () => {
    it('should emit cancel event when not loading', () => {
      spyOn(component.cancel, 'emit');
      component.loading = false;

      component.onCancel();

      expect(component.cancel.emit).toHaveBeenCalled();
    });

    it('should not emit cancel event when loading', () => {
      spyOn(component.cancel, 'emit');
      component.loading = true;

      component.onCancel();

      expect(component.cancel.emit).not.toHaveBeenCalled();
    });
  });

  describe('onBackdropClick', () => {
    it('should emit cancel event when clicking backdrop and not loading', () => {
      spyOn(component.cancel, 'emit');
      component.loading = false;

      const mockEvent = {
        target: document.createElement('div'),
        currentTarget: document.createElement('div')
      } as any;
      mockEvent.target = mockEvent.currentTarget; // Simulate backdrop click

      component.onBackdropClick(mockEvent);

      expect(component.cancel.emit).toHaveBeenCalled();
    });

    it('should not emit cancel event when clicking backdrop and loading', () => {
      spyOn(component.cancel, 'emit');
      component.loading = true;

      const mockEvent = {
        target: document.createElement('div'),
        currentTarget: document.createElement('div')
      } as any;
      mockEvent.target = mockEvent.currentTarget;

      component.onBackdropClick(mockEvent);

      expect(component.cancel.emit).not.toHaveBeenCalled();
    });

    it('should not emit cancel event when clicking inside modal content', () => {
      spyOn(component.cancel, 'emit');
      component.loading = false;

      const mockEvent = {
        target: document.createElement('button'), // Different element
        currentTarget: document.createElement('div') // Modal backdrop
      } as any;

      component.onBackdropClick(mockEvent);

      expect(component.cancel.emit).not.toHaveBeenCalled();
    });
  });

  describe('event emitters', () => {
    it('should have confirm event emitter', () => {
      expect(component.confirm).toBeDefined();
      expect(component.confirm instanceof EventEmitter).toBe(true);
    });

    it('should have cancel event emitter', () => {
      expect(component.cancel).toBeDefined();
      expect(component.cancel instanceof EventEmitter).toBe(true);
    });
  });

  describe('integration scenarios', () => {
    it('should handle complete confirmation workflow', () => {
      spyOn(component.confirm, 'emit');
      spyOn(component.cancel, 'emit');

      // Setup modal
      component.isOpen = true;
      component.title = 'Delete Task';
      component.message = 'Are you sure?';
      component.loading = false;

      // User confirms
      component.onConfirm();
      expect(component.confirm.emit).toHaveBeenCalled();

      // Reset spies
      (component.confirm.emit as jasmine.Spy).calls.reset();
      (component.cancel.emit as jasmine.Spy).calls.reset();

      // User cancels
      component.onCancel();
      expect(component.cancel.emit).toHaveBeenCalled();
    });

    it('should handle loading state correctly', () => {
      spyOn(component.confirm, 'emit');
      spyOn(component.cancel, 'emit');

      component.loading = true;

      // Try to confirm while loading
      component.onConfirm();
      expect(component.confirm.emit).not.toHaveBeenCalled();

      // Try to cancel while loading
      component.onCancel();
      expect(component.cancel.emit).not.toHaveBeenCalled();

      // Try backdrop click while loading
      const mockEvent = {
        target: document.createElement('div'),
        currentTarget: document.createElement('div')
      } as any;
      mockEvent.target = mockEvent.currentTarget;

      component.onBackdropClick(mockEvent);
      expect(component.cancel.emit).not.toHaveBeenCalled();
    });

    it('should handle different button styles', () => {
      component.confirmButtonClass = 'bg-green-600 hover:bg-green-700';
      fixture.detectChanges();

      expect(component.confirmButtonClass).toBe('bg-green-600 hover:bg-green-700');
    });
  });
});
