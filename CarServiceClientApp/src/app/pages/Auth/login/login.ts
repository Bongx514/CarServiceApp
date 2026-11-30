import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthServices } from '../../../services/auth.services';
import { LoginRequest } from '../../../models/login-request.model';
import { Router } from '@angular/router';
import { PageLoader } from '../../../components/page-loader/page-loader';
import { NotificationService } from '../../../services/notification.service';
import { finalize } from 'rxjs';

@Component({
  standalone: true,
  imports: [FormsModule, PageLoader],
  selector: 'app-login',
  styleUrl: './login.less',
  templateUrl: './login.html',
})
export class Login {
  private authService = inject(AuthServices);
  private router = inject(Router);
  currentYear = new Date().getFullYear();

  email = '';
  password = '';
  rememberMe = false;

  showPassword = false;
  readonly isLoading = signal(false);
  private notifications = inject(NotificationService);

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(form: NgForm): void {
    if (this.isLoading()) {
      return;
    }

    if (form.invalid || !this.email.trim() || !this.password) {
      this.showNotification('error', 'Enter a valid email address and password.');
      return;
    }

    const request: LoginRequest = {
      userEmail: this.email.trim(),
      password: this.password
    };

    this.isLoading.set(true);
    this.authService.login(request).pipe(
      finalize(() => {
        this.isLoading.set(false);
      })
    ).subscribe({

      next: (response) => {
        if (!response.token) {
          this.showNotification(
            'error',
            response.message || 'Authentication response did not include a token.'
          );
          return;
        }

        try {
          this.authService.setSession(response.token);
        } catch (error) {
          console.error('Unable to read the authentication token.', error);
          this.showNotification(
            'error',
            'Unable to process the authentication response. Please try again.'
          );
          return;
        }

        this.notifications.show('success', response.message || 'Signed in successfully.');
        void this.router.navigateByUrl('/');
      },

      error: (error) => {
        this.showNotification(
          'error',
          error.error?.message || 'Unable to authenticate. Please try again.'
        );
      }
    });
  }

  private showNotification(type: 'error' | 'success', message: string): void {
    this.notifications.show(type, message);
  }
}
