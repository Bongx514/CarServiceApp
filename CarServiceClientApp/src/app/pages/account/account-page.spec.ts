import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthServices } from '../../services/auth.services';
import { environment } from '../../../environments/environment';
import { AccountPage } from './account-page';

function createToken(claims: object): string {
  const encode = (value: object): string =>
    btoa(JSON.stringify(value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  return `${encode({ alg: 'none' })}.${encode(claims)}.signature`;
}

describe('AccountPage', () => {
  let fixture: ComponentFixture<AccountPage>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AccountPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthServices).setSession(createToken({ pkiUserID: 4002 }));
    fixture = TestBed.createComponent(AccountPage);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(AuthServices).logout();
    httpMock.verify();
  });

  it('loads and displays the profile details without exposing the password hash', () => {
    httpMock.expectOne(`${environment.apiUrl}/GetCurrentUser/4002`).flush({
      pkiUserID: 4002,
      userName: 'BonganiTest',
      firstName: 'Bongani',
      lastName: 'Tester',
      userEmail: 'user@email.com',
      fkiRoleID: 1,
      genderID: null,
      nationalityID: null,
      hashPassword: 'sensitive-hash',
      isActive: true,
      isBlocked: false,
      dateCreated: '2026-12-01T11:39:09.233',
      lastLogin: null,
    });
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('BonganiTest');
    expect(text).toContain('user@email.com');
    expect(text).toContain('Active');
    expect(text).toContain('Hidden for security');
    expect(text).not.toContain('sensitive-hash');
  });

  it('submits editable profile details while preserving the existing role', async () => {
    httpMock.expectOne(`${environment.apiUrl}/GetCurrentUser/4002`).flush({
      pkiUserID: 4002,
      userName: 'BonganiTest',
      firstName: 'Bongani',
      lastName: 'Tester',
      userEmail: 'user@email.com',
      fkiRoleID: 1,
      genderID: null,
      nationalityID: null,
      isActive: true,
      isBlocked: false,
      dateCreated: '2026-12-01T11:39:09.233',
      lastLogin: null,
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const updateInput = (name: string, value: string): void => {
      const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
        `input[name="${name}"]`
      );
      if (!input) {
        throw new Error(`Missing profile field: ${name}`);
      }

      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    updateInput('userName', 'bongani.updated');
    updateInput('firstName', 'Bongani');
    updateInput('lastName', 'Updated');
    updateInput('userEmail', 'updated@example.com');
    await fixture.whenStable();
    fixture.detectChanges();

    const form = (fixture.nativeElement as HTMLElement).querySelector('form');
    form?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const request = httpMock.expectOne(`${environment.apiUrl}/UpdateCurrentUser/4002`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      userName: 'bongani.updated',
      firstName: 'Bongani',
      lastName: 'Updated',
      userEmail: 'updated@example.com',
      fkiRoleID: 1,
    });
    request.flush({ message: 'Profile updated' });
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('bongani.updated');
  });
});
