import { Component, EventEmitter, Input, Output } from '@angular/core';

export type NotificationType = 'error' | 'success';

@Component({
  selector: 'app-notification-modal',
  styleUrl: './notification-modal.less',
  templateUrl: './notification-modal.html',
})
export class NotificationModal {
  @Input() open = false;
  @Input() type: NotificationType = 'error';
  @Input() message = '';
  @Input() title = '';

  @Output() dismissed = new EventEmitter<void>();

  dismiss(): void {
    this.dismissed.emit();
  }
}
