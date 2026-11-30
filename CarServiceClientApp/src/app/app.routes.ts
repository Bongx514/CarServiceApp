import { Routes } from '@angular/router';
import { Login } from './pages/Auth/login/login';
import { Registration } from './pages/Auth/registration/registration';
import { HomePage } from './pages/Home/home-page/home-page';
import { MyVehicles } from './pages/Home/my-vehicles/my-vehicles';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'login', component: Login },
  { path: 'register', component: Registration },
  { path: 'my-vehicles', component: MyVehicles },
];
