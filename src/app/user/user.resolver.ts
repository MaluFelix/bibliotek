import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { UserService } from '../core/user.service';
import { FirebaseUserModel } from '../core/user.model';

@Injectable()
export class UserResolver implements Resolve<FirebaseUserModel> {

  constructor(private userService: UserService) {}

  async resolve(): Promise<FirebaseUserModel> {
    const currentUser = await this.userService.getCurrentUser();

    await this.userService.ensureUserDocument(currentUser);

    const profile = new FirebaseUserModel();
    const provider = currentUser.providerData[0]?.providerId ?? '';

    profile.image = provider === 'password'
      ? 'https://via.placeholder.com/400x300'
      : currentUser.photoURL ?? '';

    profile.name = currentUser.displayName ?? '';
    profile.provider = provider;

    return profile;
  }
}
