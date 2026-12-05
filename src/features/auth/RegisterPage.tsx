import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PratibhaScanLogo } from '@/components/brand/PratibhaScanLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useAuth } from './AuthContext';
import { registerSchema } from './authSchemas';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { DatabaseRole } from '@/types/database.types';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
  Building2,
  GraduationCap,
  ArrowRight,
  Mail,
  Lock,
  Sparkles,
  Check,
} from 'lucide-react';

interface RoleOption {
  id: DatabaseRole;
  title: string;
  description: string;
  nameLabel: string;
  namePlaceholder: string;
  onboardingNote: string;
  icon: typeof User;
  accentBorder: string;
  accentBg: string;
  accentText: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'athlete',
    title: 'ATHLETE',
    description: 'Discover your sporting potential and track your performance.',
    nameLabel: 'Full Name',
    namePlaceholder: 'e.g. Arjun Verma',
    onboardingNote:
      'Next step: complete your biometric profile (DOB, gender, sport, height, weight, and location) to activate your Athletic Passport.',
    icon: User,
    accentBorder: 'border-[#3B82F6]',
    accentBg: 'bg-[#3B82F6]/15',
    accentText: 'text-[#3B82F6]',
  },
  {
    id: 'academy',
    title: 'ACADEMY',
    description: 'Explore the PratibhaScan experience for sports academies.',
    nameLabel: 'Contact Person / Director Name',
    namePlaceholder: 'e.g. Coach Vikram',
    onboardingNote:
      'Next step: enter your Academy Name, registration details, contact phone, location, and sports offered.',
    icon: Building2,
    accentBorder: 'border-[#FBBF24]',
    accentBg: 'bg-[#FBBF24]/15',
    accentText: 'text-[#FBBF24]',
  },
  {
    id: 'institution',
    title: 'INSTITUTION',
    description: 'Explore sports assessment for educational institutions.',
    nameLabel: 'Contact Person / Officer Name',
    namePlaceholder: 'e.g. Officer Rahul',
    onboardingNote:
      'Next step: enter your Institution Name, type (School, University, Sports Board, or Federation), contact phone, and location.',
    icon: GraduationCap,
    accentBorder: 'border-[#10B981]',
    accentBg: 'bg-[#10B981]/15',
    accentText: 'text-[#10B981]',
  },
];

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signUp, loginAsDemo } = useAuth();

  const initialRoleParam = searchParams.get('role');
  const validInitialRole: DatabaseRole =
    initialRoleParam === 'athlete' || initialRoleParam === 'academy' || initialRoleParam === 'institution'
      ? initialRoleParam
      : 'athlete';

  const [role, setRole] = useState<DatabaseRole>(validInitialRole);

  useEffect(() => {
    const param = searchParams.get('role');
    if (param === 'athlete' || param === 'academy' || param === 'institution') {
      setRole(param);
    }
  }, [searchParams]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);

  const selectedRoleConfig = ROLE_OPTIONS.find((r) => r.id === role) || ROLE_OPTIONS[0];

  const handleRoleSelect = (selectedRole: DatabaseRole) => {
    setRole(selectedRole);
  };

  const handleDemoLogin = async (targetRole: 'athlete' | 'academy' | 'institution') => {
    try {
      setIsSubmitting(true);
      await loginAsDemo(targetRole);
      navigate(`/dashboard/${targetRole}`, { replace: true });
    } catch {
      setFormError('Failed to initialize demo session. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setErrors({});

    const validation = registerSchema.safeParse({
      fullName,
      email,
      role,
      password,
      confirmPassword,
      agreeToTerms,
    });

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const { error, requiresEmailConfirmation } = await signUp({
        fullName,
        email,
        role,
        password,
        confirmPassword,
        agreeToTerms,
      });

      if (error) {
        if (error.message.includes('User already registered')) {
          setFormError('An account with this email address already exists. Please sign in instead.');
        } else {
          setFormError(error.message || 'Registration failed. Please verify your details and try again.');
        }
        setIsSubmitting(false);
        return;
      }

      if (requiresEmailConfirmation) {
        setVerificationPending(true);
        setIsSubmitting(false);
      } else {
        navigate(`/dashboard/${role}`, { replace: true });
      }
    } catch {
      setFormError('Network error occurred. Please check your connection and try again.');
      setIsSubmitting(false);
    }
  };

  if (verificationPending) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-[#020617] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex justify-center">
          <PratibhaScanLogo size="lg" tone="dark" showTagline={true} />
        </div>

        <Card className="w-full max-w-md border-[#334155] bg-[#111827] text-center shadow-2xl">
          <CardHeader className="pb-2">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">
              Account Created — Verify Your Email
            </CardTitle>
            <CardDescription className="text-sm text-[#94A3B8]">
              We sent a verification link to <strong className="text-white">{email}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Click the link in your inbox to confirm your email address, then sign in to complete your{' '}
              <span className="text-white font-semibold capitalize">{role}</span> onboarding profile.
              {import.meta.env.DEV && (
                <>
                  {' '}In local development, view your confirmation email in Mailpit at{' '}
                  <a
                    href="http://127.0.0.1:54324"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#3B82F6] underline"
                  >
                    http://127.0.0.1:54324
                  </a>.
                </>
              )}
            </p>
          </CardContent>
          <CardFooter className="flex flex-col space-y-2">
            <Link to="/login" className="w-full">
              <Button
                variant="primary"
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold"
              >
                Proceed to Sign In
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#020617] px-4 py-10 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center mb-6 space-y-2 flex flex-col items-center">
        <PratibhaScanLogo size="lg" tone="dark" showTagline={true} />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight pt-3">
          Welcome to PratibhaScan
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Choose how you want to experience PratibhaScan.
        </p>
      </div>

      {/* Main Registration Card */}
      <Card className="w-full max-w-2xl border-[#334155] bg-[#111827] shadow-2xl">
        <CardHeader className="space-y-1 pb-4 border-b border-[#334155]/70">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-xl font-bold text-white tracking-tight">
              Create Your Account
            </CardTitle>
            <span className="rounded-full border border-[#334155] bg-[#1E293B] px-2.5 py-0.5 text-[11px] font-semibold text-[#FBBF24]">
              Step 1 of 2 · Role &amp; Credentials
            </span>
          </div>
          <CardDescription className="text-xs sm:text-sm text-[#94A3B8]">
            Select your account category and enter your details to continue to onboarding.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-5 pt-5">
            {!isSupabaseConfigured() && (
              <div
                className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 p-3.5 flex items-start gap-2.5 text-xs"
                role="alert"
              >
                <Sparkles className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">Instant Sandbox Mode Active</p>
                  <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                    You can register an account immediately or use the 1-click demo sign-in buttons below to explore each portal.
                  </p>
                </div>
              </div>
            )}

            {formError && (
              <div
                className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-3.5 flex items-start gap-3 text-rose-300 text-xs"
                role="alert"
                aria-live="polite"
              >
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium">{formError}</div>
              </div>
            )}

            {/* Three Selectable Role Cards */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#CBD5E1] tracking-wide">
                Select Your Role <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ROLE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isSelected = role === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleRoleSelect(option.id)}
                      className={`relative flex flex-col items-start p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? `${option.accentBorder} ${option.accentBg} ring-2 ring-[#3B82F6]/20`
                          : 'border-[#334155] bg-[#1E293B]/60 hover:bg-[#1E293B] hover:border-[#475569]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <div
                          className={`h-9 w-9 rounded-lg flex items-center justify-center border ${
                            isSelected
                              ? `${option.accentBorder} bg-[#020617] ${option.accentText}`
                              : 'border-[#334155] bg-[#0F172A] text-[#94A3B8]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        {isSelected && (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#3B82F6] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-extrabold tracking-wider text-white">
                        {option.title}
                      </span>
                      <span className="text-[11px] text-[#94A3B8] leading-snug mt-1">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#94A3B8] bg-[#0F172A] border border-[#334155] rounded-lg px-3 py-2">
                {selectedRoleConfig.onboardingNote}
              </p>
            </div>

            {/* Full Name / Contact Person */}
            <Input
              id="register-fullname"
              type="text"
              tone="dark"
              label={selectedRoleConfig.nameLabel}
              placeholder={selectedRoleConfig.namePlaceholder}
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              disabled={isSubmitting}
              leftIcon={<User className="h-4 w-4" />}
              required
            />

            {/* Email Address */}
            <Input
              id="register-email"
              type="email"
              tone="dark"
              label="Official Email Address"
              placeholder="name@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              disabled={isSubmitting}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                tone="dark"
                label="Create Password"
                placeholder="Min 8 chars (letter + number)"
                autoComplete="new-password"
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

              <Input
                id="register-confirm-password"
                type="password"
                tone="dark"
                label="Confirm Password"
                placeholder="Re-enter password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
                disabled={isSubmitting}
                leftIcon={<Lock className="h-4 w-4" />}
                required
              />
            </div>

            {/* Terms Checkbox */}
            <div className="pt-1">
              <div className="flex items-start">
                <input
                  id="agree-terms"
                  type="checkbox"
                  checked={agreeToTerms}
                  onChange={(e) => setAgreeToTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#334155] bg-[#0F172A] text-[#3B82F6] focus:ring-[#3B82F6] cursor-pointer"
                  required
                />
                <label htmlFor="agree-terms" className="ml-2.5 block text-xs text-[#94A3B8] leading-snug cursor-pointer">
                  I agree to the PratibhaScan Terms of Service and acknowledge the biometric talent evaluation privacy guidelines.
                </label>
              </div>
              {errors.agreeToTerms && (
                <p className="text-xs font-medium text-rose-400 mt-1" role="alert">
                  {errors.agreeToTerms}
                </p>
              )}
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
              Complete Registration
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>

            {/* Quick Demo Access */}
            <div className="w-full pt-3 border-t border-[#334155] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                  Instant Demo Sign-In
                </span>
                <span className="text-[10px] text-[#64748B]">1-Click Portal Access</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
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
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#3B82F6] hover:text-[#60A5FA] hover:underline"
              >
                Sign In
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
