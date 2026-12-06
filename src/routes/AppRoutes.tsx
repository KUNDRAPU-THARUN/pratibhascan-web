import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { LandingPage } from '@/pages/LandingPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { useAuth } from '@/features/auth/AuthContext';
import { useRouteSeoMeta } from '@/hooks/usePageMeta';

const DashboardShell = lazy(() =>
  import('@/components/layout/DashboardShell').then((m) => ({ default: m.DashboardShell }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const DiscoverPage = lazy(() =>
  import('@/pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const CertificateVerifyPage = lazy(() =>
  import('@/features/vault/CertificateVerifyPage').then((m) => ({ default: m.CertificateVerifyPage }))
);
const AthleteView = lazy(() =>
  import('@/features/athlete/AthleteView').then((m) => ({ default: m.AthleteView }))
);
const AcademyView = lazy(() =>
  import('@/features/academy/AcademyView').then((m) => ({ default: m.AcademyView }))
);
const InstitutionView = lazy(() =>
  import('@/features/institution/InstitutionView').then((m) => ({ default: m.InstitutionView }))
);
const AssessmentsView = lazy(() =>
  import('@/features/assessments/AssessmentsView').then((m) => ({ default: m.AssessmentsView }))
);
const DesignSystemView = lazy(() =>
  import('@/features/design-system/DesignSystemView').then((m) => ({ default: m.DesignSystemView }))
);
const PoseDetectionView = lazy(() =>
  import('@/features/pose-detection').then((m) => ({ default: m.PoseDetectionView }))
);
const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/features/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/features/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('@/features/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const AuthCallbackPage = lazy(() =>
  import('@/features/auth/AuthCallbackPage').then((m) => ({ default: m.AuthCallbackPage }))
);
const OnboardingPage = lazy(() =>
  import('@/features/onboarding/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);

function RouteLoadingFallback() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-[#020617] text-[#94A3B8]"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#334155] border-t-[#3B82F6]" />
        <span className="text-xs font-medium">Loading PratibhaScan...</span>
      </div>
    </div>
  );
}

function DashboardRoleRedirect() {
  const { role } = useAuth();
  return <Navigate to={`/dashboard/${role || 'athlete'}`} replace />;
}

export function AppRoutes() {
  useRouteSeoMeta();

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Public Marketing Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/verify" element={<CertificateVerifyPage />} />
        </Route>

        {/* Authentication Pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />

        {/* Role Onboarding Wizard (Protected, skips onboarding check) */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute requireOnboarding={false}>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* Authenticated Dashboard Shell (Protected, requires completed onboarding) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requireOnboarding={true}>
              <DashboardShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardRoleRedirect />} />
          <Route
            path="athlete"
            element={
              <ProtectedRoute allowedRoles={['athlete']}>
                <AthleteView />
              </ProtectedRoute>
            }
          />
          <Route
            path="academy"
            element={
              <ProtectedRoute allowedRoles={['academy']}>
                <AcademyView />
              </ProtectedRoute>
            }
          />
          <Route
            path="institution"
            element={
              <ProtectedRoute allowedRoles={['institution']}>
                <InstitutionView />
              </ProtectedRoute>
            }
          />
          <Route path="assessments" element={<AssessmentsView />} />
          <Route path="pose-detection" element={<PoseDetectionView />} />
          <Route path="design-system" element={<DesignSystemView />} />
        </Route>

        {/* Separate Demonstration Preview Mode (Publicly Accessible, Non-authenticated) */}
        <Route path="/preview" element={<DashboardShell isPreview={true} />}>
          <Route index element={<Navigate to="/preview/athlete" replace />} />
          <Route path="athlete" element={<AthleteView isPreview={true} />} />
          <Route path="academy" element={<AcademyView isPreview={true} />} />
          <Route path="institution" element={<InstitutionView isPreview={true} />} />
          <Route path="assessments" element={<AssessmentsView />} />
          <Route path="pose-detection" element={<PoseDetectionView isPreview={true} />} />
          <Route path="design-system" element={<DesignSystemView />} />
        </Route>

        {/* 404 Not Found Catch-All */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
