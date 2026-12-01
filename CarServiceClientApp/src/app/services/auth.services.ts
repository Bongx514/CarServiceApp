import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { jwtDecode, JwtPayload } from 'jwt-decode';

import { LoginRequest } from '../models/login-request.model';
import { AuthResponse } from '../models/auth-response.model';
import { AuthUser } from '../models/auth-user.model';
import { CurrentUserProfile } from '../models/current-user-profile.model';
import { UpdateCurrentUserRequest } from '../models/update-current-user-request.model';
import { environment } from '../../environments/environment';

interface AuthTokenPayload extends JwtPayload {
  [claim: string]: unknown;
}

const SESSION_DURATION_MS = 15 * 60 * 1000;
const SESSION_EXPIRY_KEY = 'authExpiresAt';

@Injectable({
  providedIn: 'root'
})
export class AuthServices {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly userState = signal<AuthUser | null>(null);
  private readonly sessionExpiresAt = signal<number | null>(null);
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;

  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(
    () => this.currentUser() !== null && this.sessionExpiresAt() !== null
  );

  private apiUrl = 'http://localhost:8080/api/Auth';

  constructor() {
    this.restoreSession();
  }

  private restoreSession(): void {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
      sessionStorage.removeItem(SESSION_EXPIRY_KEY);
      return;
    }

    const expiresAt = Number(sessionStorage.getItem(SESSION_EXPIRY_KEY));
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      this.logout();
      return;
    }

    try {
      this.userState.set(this.decodeUser(token));
      this.sessionExpiresAt.set(expiresAt);
      this.scheduleExpiry(expiresAt);
    } catch (error) {
      console.error('Unable to restore the saved authentication session.', error);
      this.logout();
    }
  }

  private decodeUser(token: string): AuthUser {
    const claims = jwtDecode<AuthTokenPayload>(token);
    const getStringClaim = (...names: string[]): string | null => {
      for (const name of names) {
        const value = claims[name];
        if (typeof value === 'string' && value.length > 0) {
          return value;
        }
      }
      return null;
    };
    const getRoleId = (): string | number | null => {
      for (const name of ['roleId', 'RoleId', 'roleID', 'role_id', 'roleid']) {
        const value = claims[name];
        if ((typeof value === 'string' && value.length > 0) || typeof value === 'number') {
          return value;
        }
      }
      return null;
    };
    const getUserId = (): string | number | null => {
      for (const name of [
        'pkiUserID',
        'PkiUserID',
        'PKIUserID',
        'pkiUserId',
        'userId',
        'UserId',
        'userID',
        'UserID',
        'user_id',
        'id',
        'Id',
        'nameid',
        'sub',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
        'http://schemas.microsoft.com/ws/2008/06/identity/claims/primarysid',
      ]) {
        const value = claims[name];
        if ((typeof value === 'string' && value.length > 0) || typeof value === 'number') {
          return value;
        }
      }
      return null;
    };

    return {
      userId: getUserId(),
      username: getStringClaim(
        'username',
        'Username',
        'UserName',
        'unique_name',
        'name',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
      ),
      firstName: getStringClaim(
        'firstName',
        'FirstName',
        'firstname',
        'given_name',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname'
      ),
      surname: getStringClaim(
        'surname',
        'Surname',
        'lastName',
        'family_name',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname'
      ),
      roleId: getRoleId(),
      email: getStringClaim(
        'email',
        'Email',
        'emailaddress',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'
      ),
    };
  }

  setSession(token: string): void {
    const user = this.decodeUser(token);
    const expiresAt = Date.now() + SESSION_DURATION_MS;
    sessionStorage.setItem('authToken', token);
    sessionStorage.setItem(SESSION_EXPIRY_KEY, String(expiresAt));
    this.userState.set(user);
    this.sessionExpiresAt.set(expiresAt);
    this.scheduleExpiry(expiresAt);
  }

  logout(): void {
    if (this.expiryTimer !== null) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem(SESSION_EXPIRY_KEY);
    this.userState.set(null);
    this.sessionExpiresAt.set(null);
  }

  hasValidSession(): boolean {
    const expiresAt = this.sessionExpiresAt();
    if (!this.currentUser() || expiresAt === null) {
      return false;
    }

    if (Date.now() >= expiresAt) {
      this.logout();
      return false;
    }

    return true;
  }

  private scheduleExpiry(expiresAt: number): void {
    if (this.expiryTimer !== null) {
      clearTimeout(this.expiryTimer);
    }

    this.expiryTimer = setTimeout(() => {
      if (this.sessionExpiresAt() === expiresAt) {
        this.expireSession();
      }
    }, Math.max(expiresAt - Date.now(), 0));
  }

  private expireSession(): void {
    if (!this.isAuthenticated()) {
      return;
    }

    this.logout();
    void this.router.navigateByUrl('/');
  }

  // Authenticate user
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      this.apiUrl,
      request
    );
  }

  getCurrentUser(userId: string | number): Observable<CurrentUserProfile> {
    return this.http.get<CurrentUserProfile>(
      `${environment.apiUrl}/GetCurrentUser/${encodeURIComponent(String(userId))}`
    );
  }

  updateCurrentUser(
    userId: string | number,
    request: UpdateCurrentUserRequest
  ): Observable<unknown> {
    return this.http.post<unknown>(
      `${environment.apiUrl}/UpdateCurrentUser/${encodeURIComponent(String(userId))}`,
      request
    );
  }

  updateSessionUserDetails(request: UpdateCurrentUserRequest): void {
    this.userState.update((user) => user
      ? {
          ...user,
          username: request.userName,
          firstName: request.firstName,
          surname: request.lastName,
          email: request.userEmail,
        }
      : user);
  }

}
