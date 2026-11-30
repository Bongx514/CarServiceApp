import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthServices } from './auth.services';

function createToken(claims: object): string {
  const encode = (value: object): string =>
    btoa(JSON.stringify(value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  return `${encode({ alg: 'none' })}.${encode(claims)}.signature`;
}

describe('AuthServices', () => {
  let service: AuthServices;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(AuthServices);
  });

  it('decodes the user claims and updates authentication state', () => {
    const token = createToken({
      UserName: 'driver1',
      FirstName: 'Alex',
      Surname: 'Driver',
      RoleId: 7,
      Email: 'alex@example.com',
    });

    service.setSession(token);

    expect(service.currentUser()).toEqual({
      username: 'driver1',
      firstName: 'Alex',
      surname: 'Driver',
      roleId: 7,
      email: 'alex@example.com',
    });
    expect(service.isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem('authToken')).toBe(token);
  });

  it('clears the session on logout', () => {
    service.setSession(createToken({ username: 'driver1' }));

    service.logout();

    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('authToken')).toBeNull();
  });
});
