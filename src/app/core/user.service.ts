import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class UserService {
  constructor(
    public afAuth: AngularFireAuth
  ) {}

  getCurrentUser() {
    return firstValueFrom(
      this.afAuth.authState
    ).then(user => {
      if (!user) {
        throw new Error('No user logged in');
      }

      return user;
    });
  }

  updateCurrentUser(value: { name: string }) {
    return this.getCurrentUser().then(user => {
      return user.updateProfile({
        displayName: value.name
      });
    });
  }
}
