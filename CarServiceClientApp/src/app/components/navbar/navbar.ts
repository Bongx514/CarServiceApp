import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthServices } from '../../services/auth.services';

@Component({
  imports: [RouterLink],
  selector: 'app-navbar',
  styleUrl: './navbar.less',
  templateUrl: './navbar.html',
})
export class Navbar {
  readonly auth = inject(AuthServices);
  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.closeMenu();
  }
}
