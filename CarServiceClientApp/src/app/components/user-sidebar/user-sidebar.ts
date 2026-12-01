import { Component, HostListener, computed, inject, input, output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthServices } from '../../services/auth.services';

@Component({
  imports: [RouterLink],
  selector: 'app-user-sidebar',
  styleUrl: './user-sidebar.less',
  templateUrl: './user-sidebar.html',
})
export class UserSidebar {
  readonly open = input(false);
  readonly closed = output<void>();
  readonly auth = inject(AuthServices);
  private readonly router = inject(Router);
  readonly displayName = computed(() => {
    const user = this.auth.currentUser();
    const fullName = [user?.firstName, user?.surname].filter(Boolean).join(' ');
    return fullName || user?.username || 'Account';
  });

  close(): void {
    this.closed.emit();
  }

  logout(): void {
    this.auth.logout();
    this.close();
    void this.router.navigateByUrl('/');
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) {
      this.close();
    }
  }
}
