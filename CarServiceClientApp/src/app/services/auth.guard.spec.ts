import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { AuthServices } from './auth.services';
import { authGuard } from './auth.guard';

@Component({ template: '' })
class TestPage {}

function createToken(): string {
  const encode = (value: object): string =>
    btoa(JSON.stringify(value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  return `${encode({ alg: 'none' })}.${encode({ pkiUserID: 2 })}.signature`;
}

describe('authGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([
          { path: '', component: TestPage },
          { path: 'private', component: TestPage, canActivate: [authGuard] },
        ]),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(AuthServices).logout();
  });

  it('redirects unauthenticated users to the home page', async () => {
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/private');

    expect(router.url).toBe('/');
  });

  it('allows authenticated users to access protected pages', async () => {
    const router = TestBed.inject(Router);
    TestBed.inject(AuthServices).setSession(createToken());

    await router.navigateByUrl('/private');

    expect(router.url).toBe('/private');
  });
});
