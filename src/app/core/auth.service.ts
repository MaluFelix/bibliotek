import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  Auth,
  GoogleAuthProvider,
  UserCredential,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  user as authUser,
  verifyPasswordResetCode
} from '@angular/fire/auth';
import { UserService } from './user.service';

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'Informe um e-mail válido.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Tente novamente em alguns minutos.',
  'auth/network-request-failed': 'Sem conexão. Verifique sua internet.',
  'auth/expired-action-code': 'Este link de recuperação expirou. Solicite um novo e-mail.',
  'auth/invalid-action-code': 'Este link de recuperação é inválido ou já foi utilizado.',
  'auth/user-disabled': 'Esta conta está desativada.',
  'auth/popup-closed-by-user': '',
  'auth/cancelled-popup-request': ''
};

@Injectable()
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly userService = inject(UserService);

  readonly user = toSignal(authUser(this.auth));

  readonly ready = computed(() => this.user() !== undefined);

  readonly displayName = computed(() =>
    this.user()?.displayName ||
    this.user()?.email?.split('@')[0] ||
    'Leitora'
  );

  readonly initials = computed(() =>
    this.displayName()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('')
  );

  readonly provider = computed(() =>
    this.user()?.providerData[0]?.providerId === 'google.com'
      ? 'Google'
      : 'E-mail e senha'
  );

  async doGoogleLogin(): Promise<UserCredential> {
    const provider = new GoogleAuthProvider();

    provider.addScope('profile');
    provider.addScope('email');

    const credential = await signInWithPopup(this.auth, provider);

    await this.userService.ensureUserDocument(credential.user);

    return credential;
  }

  async doRegister(value: {
    name?: string;
    email: string;
    password: string;
  }): Promise<UserCredential> {
    const credential = await createUserWithEmailAndPassword(
      this.auth,
      value.email,
      value.password
    );

    if (value.name?.trim()) {
      await updateProfile(credential.user, {
        displayName: value.name.trim()
      });
    }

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

  async sendReset(email: string): Promise<void> {
    await sendPasswordResetEmail(this.auth, email);
  }

  async verifyResetCode(code: string): Promise<string> {
    return verifyPasswordResetCode(this.auth, code);
  }

  async confirmResetPassword(
    code: string,
    newPassword: string
  ): Promise<void> {
    await confirmPasswordReset(this.auth, code, newPassword);
  }

  doLogout(): Promise<void> {
    return signOut(this.auth);
  }

  static messageFor(error: unknown): string {
    const code = (error as { code?: string })?.code ?? '';

    return code in MESSAGES
      ? MESSAGES[code]
      : 'Algo deu errado. Tente novamente.';
  }
}
