import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthServices } from '../../services/auth.services';
import { CurrentUserProfile } from '../../models/current-user-profile.model';
import { UpdateCurrentUserRequest } from '../../models/update-current-user-request.model';
import { NotificationService } from '../../services/notification.service';

type AccountSection = 'profile' | 'settings' | 'security';

@Component({
  imports: [DatePipe, FormsModule],
  selector: 'app-account-page',
  templateUrl: './account-page.html',
})
export class AccountPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthServices);
  private readonly notifications = inject(NotificationService);
  readonly section: AccountSection = this.getSection();
  readonly profile = signal<CurrentUserProfile | null>(null);
  readonly profileLoading = signal(false);
  readonly profileError = signal<string | null>(null);
  readonly profileSaving = signal(false);
  userName = '';
  firstName = '';
  lastName = '';
  userEmail = '';

  ngOnInit(): void {
    if (this.section !== 'profile') {
      return;
    }

    const userId = this.auth.currentUser()?.userId;
    if (userId === null || userId === undefined || userId === '') {
      this.profileError.set('Your user ID is unavailable. Please sign in again to view your profile.');
      return;
    }

    this.profileLoading.set(true);
    this.auth.getCurrentUser(userId).pipe(
      finalize(() => this.profileLoading.set(false))
    ).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.populateForm(profile);
      },
      error: (error) => {
        console.error('Unable to load the current user profile.', error);
        this.profileError.set('Unable to load your profile details. Please try again later.');
      },
    });
  }

  saveProfile(form: NgForm): void {
    const profile = this.profile();
    const userId = this.auth.currentUser()?.userId;
    if (form.invalid || this.profileSaving() || !profile || userId === null || userId === undefined || userId === '') {
      form.form.markAllAsTouched();
      return;
    }

    const request: UpdateCurrentUserRequest = {
      userName: this.userName.trim(),
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      userEmail: this.userEmail.trim(),
      fkiRoleID: profile.fkiRoleID,
    };
    if (!request.userName || !request.firstName || !request.lastName || !request.userEmail) {
      this.notifications.show('error', 'Profile fields cannot be blank.');
      return;
    }

    this.profileSaving.set(true);
    this.auth.updateCurrentUser(userId, request).pipe(
      finalize(() => this.profileSaving.set(false))
    ).subscribe({
      next: () => {
        this.profile.update((currentProfile) => currentProfile
          ? {
              ...currentProfile,
              ...request,
            }
          : currentProfile);
        this.auth.updateSessionUserDetails(request);
        this.notifications.show('success', 'Your profile details have been updated.');
        form.form.markAsPristine();
      },
      error: (error) => {
        console.error('Unable to update the current user profile.', error);
        this.notifications.show(
          'error',
          error.error?.message || 'Unable to update your profile. Please try again.'
        );
      },
    });
  }

  resetProfileForm(form: NgForm): void {
    const profile = this.profile();
    if (!profile || this.profileSaving()) {
      return;
    }

    this.populateForm(profile);
    form.resetForm({
      userName: this.userName,
      firstName: this.firstName,
      lastName: this.lastName,
      userEmail: this.userEmail,
    });
  }

  private populateForm(profile: CurrentUserProfile): void {
    this.userName = profile.userName;
    this.firstName = profile.firstName;
    this.lastName = profile.lastName;
    this.userEmail = profile.userEmail;
  }

  private getSection(): AccountSection {
    const section = this.route.snapshot.data['section'];
    return section === 'settings' || section === 'security' ? section : 'profile';
  }
}
