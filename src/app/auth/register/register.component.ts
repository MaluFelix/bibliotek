import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { AuthLayoutComponent } from '../auth-layout/auth-layout.component';

const passwordsMatch = (
  group: AbstractControl
): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;

  return password === confirm ? null : { mismatch: true };
};

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayoutComponent
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).+$/)
        ]
      ],
      confirm: ['', Validators.required],
      terms: [false, Validators.requiredTrue]
    },
    {
      validators: passwordsMatch
    }
  );

  protected invalid(
    name: 'name' | 'email' | 'password' | 'terms'
  ): boolean {
    const control = this.form.controls[name];

    return control.invalid && control.touched;
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.form.getRawValue();

    await this.run(() =>
      this.auth.doRegister({
        name: name.trim(),
        email,
        password
      })
    );
  }

  protected google(): Promise<void> {
    return this.run(() => this.auth.doGoogleLogin());
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    this.busy.set(true);
    this.error.set('');

    try {
      await action();
      await this.router.navigateByUrl('/user');
    } catch (err) {
      this.error.set(AuthService.messageFor(err));
    } finally {
      this.busy.set(false);
    }
  }
}
