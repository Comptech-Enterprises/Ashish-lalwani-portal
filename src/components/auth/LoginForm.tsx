'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useHydrated } from '@/hooks/useHydrated';
import { InvalidCredentialsError, login } from '@/services/userService';

const schema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type LoginValues = z.infer<typeof schema>;

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
] as const;

export function LoginForm() {
  // Submitting stays disabled until React is ready, so the browser never posts the form itself.
  const hydrated = useHydrated();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const signIn = handleSubmit(async ({ email, password }) => {
    try {
      await login(email, password);
      // A full page load: in production the router would reuse the redirect to /login
      // that it preloaded for this link while signed out.
      window.location.replace('/dashboard');
    } catch (error) {
      const message =
        error instanceof InvalidCredentialsError
          ? error.message
          : 'Sign in failed. Please try again.';
      setError('root', { message });
    }
  });

  return (
    <form method="post" onSubmit={signIn} noValidate className="space-y-4">
      {FIELDS.map(({ name, label, type, autoComplete }) => (
        <div key={name} className="space-y-1.5">
          <Label htmlFor={name}>{label}</Label>
          <div className="relative">
            <Input
              id={name}
              type={name === 'password' && showPassword ? 'text' : type}
              autoComplete={autoComplete}
              className="h-12 rounded-xl bg-surface pr-12 pl-4"
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
              {...register(name)}
            />
            {name === 'password' && (
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-2 my-auto flex size-9 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-gold-ink"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            )}
          </div>
          {errors[name] && (
            <p id={`${name}-error`} className="text-sm text-destructive">
              {errors[name].message}
            </p>
          )}
        </div>
      ))}

      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={!hydrated || isSubmitting}>
        Sign in
      </Button>
      <p className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </p>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-auto min-h-12 w-full py-2 text-center whitespace-normal"
        disabled
      >
        Sign in with Microsoft — coming soon
      </Button>
    </form>
  );
}
