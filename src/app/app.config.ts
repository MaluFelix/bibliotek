import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { rootRouterConfig } from './app.routes';
import { provideFirebaseModular } from './core/firebase/firebase.providers';
import { AuthService } from './core/auth.service';
import { UserService } from './core/user.service';
import { UserResolver } from './user/user.resolver';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(rootRouterConfig),
    ...provideFirebaseModular(),
    AuthService,
    UserService,
    UserResolver
  ]
};
