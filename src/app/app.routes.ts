import { Routes } from '@angular/router';
import { UserResolver } from './user/user.resolver';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const rootRouterConfig: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./register/register.component').then(m => m.RegisterComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'user',
    loadComponent: () =>
      import('./user/user.component').then(m => m.UserComponent),
    canActivate: [authGuard],
    resolve: { data: UserResolver }
  },
  {
    path: '**',
    loadComponent: () =>
      import('./not-found/not-found.component').then(
        m => m.NotFoundComponent
      )
  }
];
