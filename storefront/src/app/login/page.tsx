'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/authContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'sonner';
import { User, Sparkles, ArrowRight } from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';

  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      toast.success('Welcome back to Craftora!');
      router.push(redirect);
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'Login failed. Please verify credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-[calc(100vh-280px)] bg-brand-warm-ivory flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto h-12 w-12 rounded bg-brand-primary flex items-center justify-center text-white shadow-xs">
          <User className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-3xl font-serif font-bold text-brand-text-primary">
          Sign In to Craftora
        </h2>
        <p className="mt-2 text-xs text-brand-text-secondary">
          Access your saved addresses, track your orders, and manage your artisanal bag.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-lg border border-brand-border bg-white p-8 shadow-xs space-y-6">
          {error && (
            <div className="rounded border border-state-error/30 bg-state-error-soft p-3 text-xs text-state-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
            />

            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isLoading}>
              Sign In <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </form>

          {/* Demo Customer Quick Fill */}
          <div className="pt-4 border-t border-brand-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-text-muted mb-2 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-brand-accent" /> Demo Customer Credentials
            </p>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handleQuickFill('rohan.gupta@craftora.com', 'Customer@Craftora2026!')}
                className="w-full text-left p-2 rounded border border-brand-border hover:border-brand-primary bg-brand-warm-ivory text-xs flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="font-semibold text-brand-text-primary block">Rohan Gupta</span>
                  <span className="text-[11px] text-brand-text-muted">rohan.gupta@craftora.com</span>
                </div>
                <span className="text-[10px] text-brand-primary font-medium">Click to fill</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('sneha.patel@craftora.com', 'Customer@Craftora2026!')}
                className="w-full text-left p-2 rounded border border-brand-border hover:border-brand-primary bg-brand-warm-ivory text-xs flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="font-semibold text-brand-text-primary block">Sneha Patel</span>
                  <span className="text-[11px] text-brand-text-muted">sneha.patel@craftora.com</span>
                </div>
                <span className="text-[10px] text-brand-primary font-medium">Click to fill</span>
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-brand-text-secondary">
            <span>New to Craftora? </span>
            <Link href="/register" className="font-semibold text-brand-primary hover:underline">
              Create customer account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-xs text-brand-text-muted">Loading Login...</div>}>
      <LoginContent />
    </Suspense>
  );
}
