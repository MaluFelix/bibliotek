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

@Injectable()
export class AuthService {
  private readonly auth = inject(Auth);

  doGoogleLogin(): Promise<UserCredential> {
    const provider = new GoogleAuthProvider();

    provider.addScope('profile');
    provider.addScope('email');

    return signInWithPopup(this.auth, provider);
  }

  doRegister(value: {
    email: string;
    password: string;
  }): Promise<UserCredential> {
    return createUserWithEmailAndPassword(
      this.auth,
      value.email,
      value.password
    );
  }

  doLogin(value: {
    email: string;
    password: string;
  }): Promise<UserCredential> {
    return signInWithEmailAndPassword(
      this.auth,
      value.email,
      value.password
    );
  }

  doLogout(): Promise<void> {
    return signOut(this.auth);
  }
}
