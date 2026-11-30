import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { jwtDecode, JwtPayload } from 'jwt-decode';

import { LoginRequest } from '../models/login-request.model';
import { AuthResponse } from '../models/auth-response.model';
import { AuthUser } from '../models/auth-user.model';

interface AuthTokenPayload extends JwtPayload {
  [claim: string]: unknown;
}

@Injectable({
  providedIn: 'root'
})
export class AuthServices {

  private http = inject(HttpClient);
  private readonly userState = signal<AuthUser | null>(this.restoreSession());

  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  private apiUrl = 'http://localhost:8080/api/Auth';

  private restoreSession(): AuthUser | null {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
      return null;
    }

    try {
      return this.decodeUser(token);
    } catch (error) {
      console.error('Unable to restore the saved authentication session.', error);
      sessionStorage.removeItem('authToken');
      return null;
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

    return {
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
    sessionStorage.setItem('authToken', token);
    this.userState.set(user);
  }

  logout(): void {
    sessionStorage.removeItem('authToken');
    this.userState.set(null);
  }

  // Authenticate user
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      this.apiUrl,
      request
    );
  }

}
