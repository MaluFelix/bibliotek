import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { AuthLayoutComponent } from '../auth-layout/auth-layout.component';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayoutComponent,
    IconComponent
  ],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResetPasswordComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  private code = '';

  protected readonly validating = signal(true);
  protected readonly verified = signal(false);
  protected readonly completed = signal(false);
  protected readonly busy = signal(false);
  protected readonly email = signal('');
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).+$/)
      ]
    ],
    confirmPassword: ['', Validators.required]
  });

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const mode = params.get('mode');
    const code = params.get('oobCode');

    if (mode !== 'resetPassword' || !code) {
      this.validating.set(false);
      this.error.set('Link de recuperação inválido ou incompleto.');
      return;
    }

    this.code = code;
    void this.validateCode(code);
  }

  protected async validateCode(code: string): Promise<void> {
    try {
      const email = await this.auth.verifyResetCode(code);

      this.email.set(email);
      this.verified.set(true);
    } catch (err) {
      this.error.set(AuthService.messageFor(err));
    } finally {
      this.validating.set(false);
    }
  }

  protected get passwordsDoNotMatch(): boolean {
    const password = this.form.controls.password.value;
    const confirmation = this.form.controls.confirmPassword.value;

    return password !== confirmation;
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.passwordsDoNotMatch) {
      this.form.controls.confirmPassword.markAsTouched();
      this.error.set('As senhas não coincidem.');
      return;
    }

    this.busy.set(true);
    this.error.set('');

    try {
      await this.auth.confirmResetPassword(
        this.code,
        this.form.controls.password.value
      );

      this.completed.set(true);
    } catch (err) {
      this.error.set(AuthService.messageFor(err));
    } finally {
      this.busy.set(false);
    }
  }
}
