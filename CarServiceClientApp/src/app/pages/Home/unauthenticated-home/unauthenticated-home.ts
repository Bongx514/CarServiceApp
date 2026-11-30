import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-unauthenticated-home',
  templateUrl: './unauthenticated-home.html',
})
export class UnauthenticatedHome {}
