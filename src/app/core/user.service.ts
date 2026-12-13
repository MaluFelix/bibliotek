import { Injectable, inject } from '@angular/core';
import { Auth, User, updateProfile, user } from '@angular/fire/auth';
import { firstValueFrom, take } from 'rxjs';

@Injectable()
export class UserService {
  private readonly auth = inject(Auth);

  async getCurrentUser(): Promise<User> {
    const currentUser = await firstValueFrom(
      user(this.auth).pipe(take(1))
    );

    if (!currentUser) {
      throw new Error('No user logged in');
    }

    return currentUser;
  }

  async updateCurrentUser(value: { name: string }): Promise<void> {
    const currentUser = await this.getCurrentUser();

    await updateProfile(currentUser, {
      displayName: value.name
    });
  }
}
