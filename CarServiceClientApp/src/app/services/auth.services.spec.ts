import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthServices } from './auth.services';

function createToken(claims: object): string {
  const encode = (value: object): string =>
    btoa(JSON.stringify(value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  return `${encode({ alg: 'none' })}.${encode(claims)}.signature`;
}

describe('AuthServices', () => {
  let service: AuthServices;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthServices);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    service.logout();
    httpMock.verify();
    vi.useRealTimers();
  });

  it('decodes the user claims and updates authentication state', () => {
    const token = createToken({
      pkiUserID: 2,
      UserName: 'driver1',
      FirstName: 'Alex',
      Surname: 'Driver',
      RoleId: 7,
      Email: 'alex@example.com',
    });

    service.setSession(token);

    expect(service.currentUser()).toEqual({
      userId: 2,
      username: 'driver1',
      firstName: 'Alex',
      surname: 'Driver',
      roleId: 7,
      email: 'alex@example.com',
    });
    expect(service.isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem('authToken')).toBe(token);
  });

  it('loads the profile using its user ID', () => {
    const token = createToken({ pkiUserID: 2 });
    service.setSession(token);

    service.getCurrentUser(2).subscribe();

    const request = httpMock.expectOne(`${environment.apiUrl}/GetCurrentUser/2`);
    expect(request.request.method).toBe('GET');
    request.flush({
      pkiUserID: 2,
      userName: 'driver1',
      firstName: 'Alex',
      lastName: 'Driver',
      userEmail: 'alex@example.com',
      fkiRoleID: 7,
      genderID: null,
      nationalityID: null,
      isActive: true,
      isBlocked: false,
      dateCreated: '2026-11-21T12:14:21.25',
      lastLogin: null,
    });
  });

  it('posts the editable profile fields to the update endpoint', () => {
    const requestBody = {
      userName: 'driver2',
      firstName: 'Alex',
      lastName: 'Driver',
      userEmail: 'alex@example.com',
      fkiRoleID: 7,
    };

    service.updateCurrentUser(2, requestBody).subscribe();

    const request = httpMock.expectOne(`${environment.apiUrl}/UpdateCurrentUser/2`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    request.flush({ message: 'Profile updated' });
  });

  it('clears the session on logout', () => {
    service.setSession(createToken({ username: 'driver1' }));

    service.logout();

    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('authToken')).toBeNull();
  });

  it('expires the session and redirects home after 15 minutes', () => {
    vi.useFakeTimers();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    service.setSession(createToken({ pkiUserID: 2 }));

    vi.advanceTimersByTime(15 * 60 * 1000);

    expect(service.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('authToken')).toBeNull();
    expect(sessionStorage.getItem('authExpiresAt')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/');
  });
});
