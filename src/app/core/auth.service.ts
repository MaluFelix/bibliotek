import { Injectable, inject } from '@angular/core';
import {
  Auth,
  GoogleAuthProvider,
  UserCredential,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from '@angular/fire/auth';
import { UserService } from './user.service';

@Injectable()
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly userService = inject(UserService);

  async doGoogleLogin(): Promise<UserCredential> {
    const provider = new GoogleAuthProvider();

    provider.addScope('profile');
    provider.addScope('email');

    const credential = await signInWithPopup(this.auth, provider);

    await this.userService.ensureUserDocument(credential.user);

    return credential;
  }

  async doRegister(value: {
    email: string;
    password: string;
  }): Promise<UserCredential> {
    const credential = await createUserWithEmailAndPassword(
      this.auth,
      value.email,
      value.password
    );

    await this.userService.ensureUserDocument(credential.user);

    return credential;
  }

  async doLogin(value: {
    email: string;
    password: string;
  }): Promise<UserCredential> {
    const credential = await signInWithEmailAndPassword(
      this.auth,
      value.email,
      value.password
    );

    await this.userService.ensureUserDocument(credential.user);

    return credential;
  }

  doLogout(): Promise<void> {
    return signOut(this.auth);
  }
}
