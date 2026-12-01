import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthServices } from '../../services/auth.services';
import { UserSidebar } from '../user-sidebar/user-sidebar';

@Component({
  imports: [RouterLink, UserSidebar],
  selector: 'app-navbar',
  styleUrl: './navbar.less',
  templateUrl: './navbar.html',
})
export class Navbar {
  readonly auth = inject(AuthServices);
  readonly menuOpen = signal(false);
  readonly userSidebarOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  toggleUserSidebar(): void {
    this.userSidebarOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  closeUserSidebar(): void {
    this.userSidebarOpen.set(false);
  }
}
