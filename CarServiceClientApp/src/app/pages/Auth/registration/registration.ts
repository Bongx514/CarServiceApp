import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PageLoader } from '../../../components/page-loader/page-loader';
import { RegistrationRequest } from '../../../models/registration-request.model';
import { NotificationService } from '../../../services/notification.service';
import { RegistrationService } from '../../../services/registration.service';

@Component({
  imports: [FormsModule, RouterLink, PageLoader],
  selector: 'app-registration',
  styleUrl: './registration.less',
  templateUrl: './registration.html',
})
export class Registration {
  private readonly registrationService = inject(RegistrationService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  readonly isLoading = signal(false);
  readonly currentYear = new Date().getFullYear();

  userName = '';
  firstName = '';
  lastName = '';
  userEmail = '';
  password = '';
  showPassword = false;

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(form: NgForm): void {
    if (this.isLoading()) {
      return;
    }

    if (form.invalid) {
      this.notifications.show('error', 'Complete all fields with valid information.');
      return;
    }

    const request: RegistrationRequest = {
      userName: this.userName.trim(),
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      roleID: 1,
      userEmail: this.userEmail.trim(),
      password: this.password,
    };

    this.isLoading.set(true);
    this.registrationService.register(request).pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({
      next: () => {
        this.notifications.show(
          'success',
          'Your account has been created. You can now sign in.'
        );
        void this.router.navigateByUrl('/login');
      },
      error: (error) => {
        this.notifications.show(
          'error',
          error.error?.message || 'Unable to create your account. Please try again.'
        );
      },
    });
  }
}
