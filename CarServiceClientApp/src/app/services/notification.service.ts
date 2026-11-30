import { Injectable, signal } from '@angular/core';
import type { NotificationType } from '../components/notification-modal/notification-modal';

export interface NotificationData {
  type: NotificationType;
  message: string;
  title?: string;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly notificationState = signal<NotificationData | null>(null);

  readonly current = this.notificationState.asReadonly();

  show(type: NotificationType, message: string, title?: string): void {
    this.notificationState.set({ type, message, title });
  }

  dismiss(): void {
    this.notificationState.set(null);
  }
}
