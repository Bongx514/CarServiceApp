import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RegistrationRequest } from '../models/registration-request.model';

@Injectable({
  providedIn: 'root',
})
export class RegistrationService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = 'http://localhost:8080/api/Registration';

  register(request: RegistrationRequest): Observable<unknown> {
    return this.http.post<unknown>(this.endpoint, request);
  }
}
