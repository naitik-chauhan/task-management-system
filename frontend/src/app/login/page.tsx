'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const { guestLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGuestLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await guestLogin();
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-background px-4">
      <div className="w-full max-w-[384px]">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-base-text text-base-background">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2 2 21h20L12 2z" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-base-text">
            Assessment Task
          </span>
        </div>

        <div className="rounded-card border border-base-border bg-base-card p-6">
          <div className="mb-6 text-center">
            <h1 className="text-lg font-semibold text-base-text">
              Let&apos;s get back on track
            </h1>
            <p className="mt-1 text-sm text-base-muted">
              Enter your email below to login to your account.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              onClick={handleGuestLogin}
              disabled={loading}
              className="w-full !bg-base-text !text-base-background hover:opacity-90"
            >
              {loading ? 'Signing in…' : 'Continue as Guest'}
            </Button>

            <Button
              variant="secondary"
              disabled
              title="Google OAuth requires a configured client ID — not wired up in this assessment build. Use Continue as Guest instead."
              className="w-full"
            >
              <GoogleIcon />
              Login with Google
            </Button>
          </div>

          {error && (
            <p className="mt-3 text-center text-sm text-red-600">{error}</p>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-base-muted">
          By clicking continue, you agree to our{' '}
          <a href="#" className="underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="underline">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.85A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.85z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
