import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PratibhaScanLogo } from '@/components/brand/PratibhaScanLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/features/auth/AuthContext';
import { SUPPORTED_LOCALES, type SupportedLocale } from '@/lib/i18n';
import { Menu, X, ArrowRight, LogOut, Globe2 } from 'lucide-react';

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locale, setLocale] = useState<SupportedLocale>(() => {
    if (typeof localStorage === 'undefined') return 'en';
    return (localStorage.getItem('ps_locale') as SupportedLocale) || 'en';
  });
  const location = useLocation();
  const { user, role, signOut } = useAuth();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  const navLinks = [
    { label: 'Home', href: '/#home' },
    { label: 'Platform', href: '/#platform' },
    { label: 'Roles', href: '/#roles' },
    { label: 'AI Technology', href: '/#ai-technology' },
    { label: 'Sports', href: '/#sports' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Discover', href: '/discover' },
    { label: 'Verify', href: '/verify' },
    { label: 'About', href: '/#about' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#334155]/80 bg-[#020617]/95 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Official PratibhaScan Logo */}
          <div className="shrink-0">
            <PratibhaScanLogo size="md" tone="dark" showTagline={true} />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-4" aria-label="Main navigation">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="whitespace-nowrap text-xs font-medium text-[#94A3B8] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded px-1 py-0.5"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <label className="sr-only" htmlFor="global-locale-select">
              Select language
            </label>
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#334155] bg-[#1E293B] px-2 py-1 text-xs text-[#94A3B8]">
              <Globe2 className="h-3.5 w-3.5 text-[#3B82F6]" />
              <select
                id="global-locale-select"
                aria-label="Select language"
                value={locale}
                onChange={(e) => {
                  const next = e.target.value as SupportedLocale;
                  setLocale(next);
                  if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('ps_locale', next);
                  }
                }}
                className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code} className="bg-[#020617] text-white">
                    {loc.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
            {user ? (
              <div className="flex items-center gap-3">
                <Badge
                  variant={role === 'athlete' ? 'teal' : role === 'academy' ? 'blue' : 'default'}
                  className="capitalize"
                >
                  {role || 'User'}
                </Badge>
                <Link to={`/dashboard/${role || 'athlete'}`}>
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-[#3B82F6] hover:bg-[#2563EB] text-white shadow-sm"
                  >
                    Dashboard
                    <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signOut()}
                  className="text-[#94A3B8] hover:text-white hover:bg-[#1E293B] p-2"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link to="/login" className="shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="whitespace-nowrap text-[#94A3B8] hover:text-white hover:bg-[#1E293B]"
                  >
                    Login
                  </Button>
                </Link>
                <Link to="/register" className="shrink-0">
                  <Button
                    variant="primary"
                    size="sm"
                    className="whitespace-nowrap bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold shadow-sm"
                  >
                    Get Started Free
                    <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 xl:hidden shrink-0">
            {!user && (
              <Link to="/register" className="sm:hidden">
                <Button
                  variant="primary"
                  size="sm"
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs px-2.5 h-8"
                >
                  Get Started
                </Button>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#334155] bg-[#0F172A] px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#94A3B8] hover:bg-[#1E293B] hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-3 border-t border-[#334155] flex flex-col gap-2">
              {user ? (
                <>
                  <Link to={`/dashboard/${role || 'athlete'}`} onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" size="md" className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                      Open Dashboard
                      <ArrowRight className="h-4 w-4 ml-1.5" />
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      signOut();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]"
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="outline"
                      size="md"
                      className="w-full border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]"
                    >
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="primary"
                      size="md"
                      className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold"
                    >
                      Get Started Free
                      <ArrowRight className="h-4 w-4 ml-1.5" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
