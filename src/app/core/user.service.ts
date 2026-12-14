import { Injectable, inject } from '@angular/core';
import { Auth, User, updateProfile, user } from '@angular/fire/auth';
import {
  Firestore,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from '@angular/fire/firestore';
import { Timestamp } from 'firebase/firestore';
import { firstValueFrom, take } from 'rxjs';
import { UserDoc } from './firestore-schema';

@Injectable()
export class UserService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);

  async getCurrentUser(): Promise<User> {
    const currentUser = await firstValueFrom(
      user(this.auth).pipe(take(1))
    );

    if (!currentUser) {
      throw new Error('No user logged in');
    }

    return currentUser;
  }

  async ensureUserDocument(currentUser: User): Promise<void> {
    const userRef = doc(this.firestore, 'users', currentUser.uid);
    const userSnapshot = await getDoc(userRef);

    if (userSnapshot.exists()) {
      return;
    }

    const userData: UserDoc = {
      createdAt: Timestamp.now(),
      goal: {
        year: new Date().getFullYear(),
        target: 24
      },
      aiPreferences: {
        allowReviewAnalysis: false,
        allowReviewAnalysisAt: null
      }
    };

    if (currentUser.displayName) {
      userData.displayName = currentUser.displayName;
    }

    await setDoc(userRef, userData);
  }

  async updateCurrentUser(value: { name: string }): Promise<void> {
    const currentUser = await this.getCurrentUser();

    await updateProfile(currentUser, {
      displayName: value.name
    });

    await this.ensureUserDocument(currentUser);

    const userRef = doc(this.firestore, 'users', currentUser.uid);

    await updateDoc(userRef, {
      displayName: value.name
    });
  }
}
