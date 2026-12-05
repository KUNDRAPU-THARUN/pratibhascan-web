import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteMetaConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  robots: string;
}

const BASE_URL = 'https://pratibhascan-web.vercel.app';

function resolveRouteMeta(pathname: string): RouteMetaConfig {
  if (pathname === '/') {
    return {
      title: 'PratibhaScan | AI-Powered Sports Talent Assessment',
      description:
        'Discover your sporting potential with PratibhaScan. Explore AI-powered movement analysis, standardized physical assessments, and role portals for Athletes, Academies, and Institutions.',
      canonicalPath: '/',
      robots: 'index, follow',
    };
  }
  if (pathname === '/register') {
    return {
      title: 'Create Account | PratibhaScan',
      description:
        'Register for PratibhaScan as an Athlete, Sports Academy, or Educational Institution to access movement assessment and performance tracking.',
      canonicalPath: '/register',
      robots: 'index, follow',
    };
  }
  if (pathname === '/login') {
    return {
      title: 'Sign In | PratibhaScan',
      description:
        'Sign in to your PratibhaScan Athlete, Academy, or Institution portal.',
      canonicalPath: '/login',
      robots: 'index, follow',
    };
  }
  if (pathname === '/forgot-password') {
    return {
      title: 'Reset Password | PratibhaScan',
      description:
        'Request password recovery instructions for your PratibhaScan account.',
      canonicalPath: '/forgot-password',
      robots: 'index, follow',
    };
  }
  if (pathname.startsWith('/preview')) {
    return {
      title: 'Interactive Preview | PratibhaScan',
      description:
        'Non-authenticated demonstration preview of the PratibhaScan Athlete, Academy, Institution, Assessment, and AI Pose Studio interfaces.',
      robots: 'noindex, nofollow',
    };
  }
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/reset-password')
  ) {
    return {
      title: 'Portal | PratibhaScan',
      description: 'Authenticated PratibhaScan workspace.',
      robots: 'noindex, nofollow',
    };
  }

  return {
    title: 'Page Not Found | PratibhaScan',
    description: 'The requested page could not be found on PratibhaScan.',
    robots: 'noindex, nofollow',
  };
}

function upsertMeta(selector: string, attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Synchronizes document title, meta description, canonical URL, and robots directives per route.
 */
export function useRouteSeoMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = resolveRouteMeta(pathname);
    document.title = meta.title;

    upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
    upsertMeta('meta[name="robots"]', 'name', 'robots', meta.robots);

    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (meta.canonicalPath) {
      const href = `${BASE_URL}${meta.canonicalPath}`;
      if (canonicalEl) {
        canonicalEl.setAttribute('href', href);
      } else {
        const link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        link.setAttribute('href', href);
        document.head.appendChild(link);
      }
    } else if (canonicalEl) {
      canonicalEl.remove();
    }
  }, [pathname]);
}
