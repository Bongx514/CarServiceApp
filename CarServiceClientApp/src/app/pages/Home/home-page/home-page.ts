import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthServices } from '../../../services/auth.services';
import { UnauthenticatedHome } from '../unauthenticated-home/unauthenticated-home';

@Component({
  imports: [RouterLink, UnauthenticatedHome],
  selector: 'app-home-page',
  styleUrl: './home-page.less',
  templateUrl: './home-page.html',
})
export class HomePage {
  readonly auth = inject(AuthServices);

  readonly upcomingMaintenance = [
    { title: 'Oil and filter change', due: '12 December 2026', status: 'Due soon' },
    { title: 'Tyre rotation', due: '20 December 2026', status: 'Planned' },
  ];

  readonly recentActivity = [
    { title: 'Routine service completed', date: '2 September 2026', detail: 'Service record added' },
    { title: 'Maintenance reminder created', date: '18 August 2026', detail: 'Oil and filter change' },
  ];
}
