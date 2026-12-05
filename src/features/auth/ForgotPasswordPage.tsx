import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PratibhaScanLogo } from '@/components/brand/PratibhaScanLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useAuth } from './AuthContext';
import { forgotPasswordSchema } from './authSchemas';
import { AlertCircle, CheckCircle2, Mail, ArrowLeft } from 'lucide-react';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = forgotPasswordSchema.safeParse({ email });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || 'Invalid email address');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: resetError } = await resetPassword(email);
      if (resetError) {
        setError(resetError.message || 'Failed to dispatch reset instructions.');
        setIsSubmitting(false);
        return;
      }
      setIsSuccess(true);
    } catch {
      setError('Network connection failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#020617] px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8 flex flex-col items-center">
        <PratibhaScanLogo size="lg" tone="dark" showTagline={true} />
      </div>

      <Card className="w-full max-w-md border-[#334155] bg-[#111827] shadow-2xl">
        <CardHeader className="space-y-1 pb-4 border-b border-[#334155]/70">
          <CardTitle className="text-2xl font-bold text-white tracking-tight">
            Reset Password
          </CardTitle>
          <CardDescription className="text-sm text-[#94A3B8]">
            Enter your account email address and we will dispatch password recovery instructions.
          </CardDescription>
        </CardHeader>

        {isSuccess ? (
          <CardContent className="space-y-4 pt-5">
            <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 p-4 text-center">
              <CheckCircle2 className="h-10 w-10 text-[#10B981] mx-auto mb-2" />
              <h3 className="text-sm font-bold text-white">Recovery Email Dispatched</h3>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                If an account exists for <strong className="text-white">{email}</strong>, you will receive a secure password reset link shortly.
              </p>
              {import.meta.env.DEV && (
                <p className="text-[11px] text-[#94A3B8] mt-2">
                  In local development, check your message in Mailpit at{' '}
                  <a
                    href="http://127.0.0.1:54324"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#3B82F6] underline"
                  >
                    http://127.0.0.1:54324
                  </a>.
                </p>
              )}
            </div>
            <Link to="/login" className="block pt-2">
              <Button
                variant="outline"
                className="w-full border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Return to Sign In
              </Button>
            </Link>
          </CardContent>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="space-y-4 pt-5">
              {error && (
                <div
                  className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-3 flex items-start gap-3 text-rose-300 text-xs"
                  role="alert"
                >
                  <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              <Input
                id="reset-email"
                type="email"
                tone="dark"
                label="Account Email Address"
                placeholder="name@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                leftIcon={<Mail className="h-4 w-4" />}
                required
              />
            </CardContent>

            <CardFooter className="flex flex-col space-y-4 pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold shadow-sm"
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                Send Reset Instructions
              </Button>

              <div className="text-center text-xs text-[#94A3B8] pt-3 border-t border-[#334155] w-full">
                Remembered your password?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#3B82F6] hover:text-[#60A5FA] hover:underline inline-flex items-center"
                >
                  Sign In
                </Link>
              </div>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
