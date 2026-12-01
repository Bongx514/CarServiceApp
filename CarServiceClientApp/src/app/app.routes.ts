import { Routes } from '@angular/router';
import { Login } from './pages/Auth/login/login';
import { Registration } from './pages/Auth/registration/registration';
import { HomePage } from './pages/Home/home-page/home-page';
import { MyVehicles } from './pages/Home/my-vehicles/my-vehicles';
import { AccountPage } from './pages/account/account-page';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'login', component: Login },
  { path: 'register', component: Registration },
  { path: 'my-vehicles', component: MyVehicles, canActivate: [authGuard] },
  { path: 'profile', component: AccountPage, data: { section: 'profile' }, canActivate: [authGuard] },
  { path: 'settings', component: AccountPage, data: { section: 'settings' }, canActivate: [authGuard] },
  { path: 'security', component: AccountPage, data: { section: 'security' }, canActivate: [authGuard] },
];
