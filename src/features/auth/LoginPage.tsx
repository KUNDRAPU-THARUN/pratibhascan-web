import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { PratibhaScanLogo } from '@/components/brand/PratibhaScanLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useAuth } from './AuthContext';
import { loginSchema } from './authSchemas';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  User,
  Building2,
  GraduationCap,
} from 'lucide-react';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, loginAsDemo } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if redirected from a protected route
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;

  const handleDemoLogin = async (targetRole: 'athlete' | 'academy' | 'institution') => {
    setIsSubmitting(true);
    setFormError(null);
    try {
      await loginAsDemo(targetRole);
      navigate(from || `/dashboard/${targetRole}`, { replace: true });
    } catch {
      setFormError('Failed to initiate demo session. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setErrors({});

    const validation = loginSchema.safeParse({ email, password });
    if (!validation.success) {
      const fieldErrors: { email?: string; password?: string } = {};
      validation.error.issues.forEach((err) => {
        if (err.path[0] === 'email') fieldErrors.email = err.message;
        if (err.path[0] === 'password') fieldErrors.password = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await signIn({ email, password });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setFormError('Invalid email or password. Please verify your credentials and try again.');
        } else if (error.message.includes('Email not confirmed')) {
          setFormError('Your email address has not been confirmed yet. Please check your inbox for the verification link.');
        } else {
          setFormError(error.message || 'An error occurred during sign in. Please try again.');
        }
        setIsSubmitting(false);
        return;
      }

      navigate(from || '/dashboard', { replace: true });
    } catch {
      setFormError('Network connection failed. Please check your connectivity and try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#020617] px-4 py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8 flex flex-col items-center">
        <PratibhaScanLogo size="lg" tone="dark" showTagline={true} />
        <p className="mt-3 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">
          Athlete · Academy · Institution Portal
        </p>
      </div>

      {/* Main Login Card */}
      <Card className="w-full max-w-md border-[#334155] bg-[#111827] shadow-2xl">
        <CardHeader className="space-y-1 pb-4 border-b border-[#334155]/70">
          <CardTitle className="text-2xl font-bold text-white tracking-tight">
            Sign In to PratibhaScan
          </CardTitle>
          <CardDescription className="text-sm text-[#94A3B8]">
            Enter your credentials to access your role-verified portal
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-4 pt-5">
            {!isSupabaseConfigured() && (
              <div
                className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 p-3 flex items-start gap-2.5 text-xs"
                role="alert"
              >
                <Sparkles className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">Instant Demo Mode Active</p>
                  <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                    Sign in using the 1-click portal buttons below or enter your credentials to explore the platform.
                  </p>
                </div>
              </div>
            )}

            {formError && (
              <div
                className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-3 flex items-start gap-3 text-rose-300 text-xs"
                role="alert"
                aria-live="polite"
              >
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium">{formError}</div>
              </div>
            )}

            <Input
              id="login-email"
              type="email"
              tone="dark"
              label="Email Address"
              placeholder="name@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              disabled={isSubmitting}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />

            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              tone="dark"
              label="Password"
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              disabled={isSubmitting}
              leftIcon={<Lock className="h-4 w-4" />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              required
            />

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded border-[#334155] bg-[#0F172A] text-[#3B82F6] focus:ring-[#3B82F6] cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs text-[#94A3B8] cursor-pointer">
                  Remember session
                </label>
              </div>

              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#3B82F6] hover:text-[#60A5FA] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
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
              Sign In
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>

            {/* Quick Demo Sign-In */}
            <div className="w-full pt-3 border-t border-[#334155] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                  Instant Demo Sign-In
                </span>
                <span className="text-[10px] text-[#64748B]">1-Click Portal Access</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('athlete')}
                  disabled={isSubmitting}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-[#334155] bg-[#1E293B]/60 hover:bg-[#3B82F6]/15 hover:border-[#3B82F6] transition-all text-center cursor-pointer disabled:opacity-50"
                  title="Sign in as Demo Athlete (Arjun Verma)"
                >
                  <User className="h-4 w-4 text-[#3B82F6] mb-1" />
                  <span className="text-xs font-bold text-white">Athlete</span>
                  <span className="text-[10px] text-[#94A3B8]">Arjun Verma</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('academy')}
                  disabled={isSubmitting}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-[#334155] bg-[#1E293B]/60 hover:bg-[#FBBF24]/15 hover:border-[#FBBF24] transition-all text-center cursor-pointer disabled:opacity-50"
                  title="Sign in as Demo Academy Director (Coach Vikram)"
                >
                  <Building2 className="h-4 w-4 text-[#FBBF24] mb-1" />
                  <span className="text-xs font-bold text-white">Academy</span>
                  <span className="text-[10px] text-[#94A3B8]">Coach Vikram</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('institution')}
                  disabled={isSubmitting}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-[#334155] bg-[#1E293B]/60 hover:bg-[#10B981]/15 hover:border-[#10B981] transition-all text-center cursor-pointer disabled:opacity-50"
                  title="Sign in as Demo Institution Officer (Officer Rahul)"
                >
                  <GraduationCap className="h-4 w-4 text-[#10B981] mb-1" />
                  <span className="text-xs font-bold text-white">Institution</span>
                  <span className="text-[10px] text-[#94A3B8]">Officer Rahul</span>
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-[#94A3B8] pt-3 border-t border-[#334155] w-full">
              Don&apos;t have an account yet?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#3B82F6] hover:text-[#60A5FA] hover:underline"
              >
                Register for PratibhaScan
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>

      {/* Attribution */}
      <p className="mt-8 text-center text-xs text-[#64748B]">
        PratibhaScan — AI-Powered Talent Assessment
      </p>
    </div>
  );
}
