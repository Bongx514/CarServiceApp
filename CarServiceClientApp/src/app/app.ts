import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './components/navbar/navbar';
import { NotificationModal } from './components/notification-modal/notification-modal';
import { NotificationService } from './services/notification.service';

@Component({
  imports: [RouterOutlet, Navbar, NotificationModal],
  selector: 'app-root',
  styleUrl: './app.less',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('CarServiceClientApp');
  readonly notifications = inject(NotificationService);
}
