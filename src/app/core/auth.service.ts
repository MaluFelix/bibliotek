import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

@Injectable()
export class AuthService {
  constructor(private afAuth: AngularFireAuth) {}

  doGoogleLogin() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');

    return this.afAuth.signInWithPopup(provider);
  }

  doRegister(value: { email: string; password: string }) {
    return this.afAuth.createUserWithEmailAndPassword(
      value.email,
      value.password
    );
  }

  doLogin(value: { email: string; password: string }) {
    return this.afAuth.signInWithEmailAndPassword(
      value.email,
      value.password
    );
  }

  doLogout() {
    return this.afAuth.signOut();
  }
}
