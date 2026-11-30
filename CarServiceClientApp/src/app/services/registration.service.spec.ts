import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { RegistrationRequest } from '../models/registration-request.model';
import { RegistrationService } from './registration.service';

describe('RegistrationService', () => {
  let service: RegistrationService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RegistrationService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('posts the registration payload to the registration endpoint', () => {
    const request: RegistrationRequest = {
      userName: 'driver1',
      firstName: 'Alex',
      lastName: 'Driver',
      roleID: 0,
      userEmail: 'alex@example.com',
      password: 'secure-password',
    };

    service.register(request).subscribe();

    const apiRequest = httpTestingController.expectOne(`${environment.apiUrl}/Registration`);
    expect(apiRequest.request.method).toBe('POST');
    expect(apiRequest.request.body).toEqual(request);
    apiRequest.flush({ message: 'Registration received' });
  });
});
