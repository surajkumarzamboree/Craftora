'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/features/auth/authContext';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // If already authenticated as admin, go straight to dashboard
  React.useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      await login(data);
      toast.success('Welcome back to Craftora Admin');
      router.push('/dashboard');
    } catch (err: any) {
      const message = err.message || 'Invalid administrator credentials. Please check and try again.';
      setServerError(message);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-brand-warm-ivory">
      <div className="w-full max-w-md bg-white rounded-xl border border-brand-border p-8 shadow-sm">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center pb-6 border-b border-brand-neutral-border/50">
          <Logo className="mb-2" />
          <p className="text-xs text-brand-text-secondary mt-1">
            Sign in to access platform oversight, orders and artisan moderation.
          </p>
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div className="mt-6 flex items-start gap-3 p-3.5 rounded-lg bg-state-error-soft text-state-error border border-state-error/20 text-xs leading-relaxed">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>{serverError}</div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-brand-text-primary mb-1.5">
              Administrator Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-brand-text-secondary pointer-events-none" />
              <Input
                type="email"
                placeholder="admin@craftora.test"
                className="pl-9"
                error={!!errors.email}
                {...register('email')}
                autoComplete="email"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-state-error">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-brand-text-primary mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-brand-text-secondary pointer-events-none" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="pl-9 pr-9"
                error={!!errors.password}
                {...register('password')}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-brand-text-secondary hover:text-brand-text-primary focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span className="sr-only">Toggle password visibility</span>
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-state-error">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full mt-2 h-10"
            isLoading={isSubmitting}
          >
            Sign in to Admin Console
          </Button>
        </form>

        <div className="mt-6 text-center text-[11px] text-brand-text-secondary">
          Craftora BCSP-064 Platform Operations &bull; Port 4000
        </div>
      </div>
    </div>
  );
}
