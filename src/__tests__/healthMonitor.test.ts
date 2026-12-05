import { describe, it, expect } from 'vitest';
import { classifyHealthError, reportHealthEvent } from '@/lib/healthMonitor';

describe('PratibhaScan Production Health Monitor', () => {
  it('classifies camera permission errors as user_permission', () => {
    expect(classifyHealthError(new Error('NotAllowedError: Permission denied'))).toBe('user_permission');
  });

  it('classifies WebGL/media device unsupported errors as browser_compatibility', () => {
    expect(classifyHealthError(new Error('WebGL unsupported on target system'))).toBe('browser_compatibility');
  });

  it('classifies fetch/timeout errors as network_failure', () => {
    expect(classifyHealthError(new Error('Failed to fetch resource'))).toBe('network_failure');
  });

  it('classifies Supabase/RLS errors as backend_failure', () => {
    expect(classifyHealthError(new Error('Supabase PostgREST RLS 403 error'))).toBe('backend_failure');
  });

  it('redacts Bearer tokens and JWTs from logged health events', () => {
    const evt = reportHealthEvent(
      'AuthCheck',
      new Error('Failed with Bearer secret-token-123 and eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig')
    );
    expect(evt.message).not.toContain('secret-token-123');
    expect(evt.message).not.toContain('eyJhbGciOiJIUzI1NiJ9');
    expect(evt.message).toContain('[REDACTED]');
    expect(evt.message).toContain('[TOKEN_REDACTED]');
  });
});
