export type HealthIssueCategory =
  | 'application_bug'
  | 'network_failure'
  | 'browser_compatibility'
  | 'user_permission'
  | 'backend_failure';

export interface HealthEvent {
  category: HealthIssueCategory;
  context: string;
  message: string;
  timestamp: string;
}

/**
 * Classifies an unknown runtime error into one of 5 operational health categories
 * without logging sensitive tokens, passwords, or private athlete records.
 */
export function classifyHealthError(error: unknown): HealthIssueCategory {
  const raw =
    error instanceof Error
      ? `${error.name} ${error.message}`.toLowerCase()
      : String(error ?? '').toLowerCase();

  if (
    raw.includes('notallowederror') ||
    raw.includes('permission denied') ||
    raw.includes('permission dismissed') ||
    raw.includes('camera') && raw.includes('denied')
  ) {
    return 'user_permission';
  }

  if (
    raw.includes('notfounderror') ||
    raw.includes('mediadevices') ||
    raw.includes('webgl') ||
    raw.includes('not supported') ||
    raw.includes('unsupported')
  ) {
    return 'browser_compatibility';
  }

  if (
    raw.includes('network') ||
    raw.includes('failed to fetch') ||
    raw.includes('timeout') ||
    raw.includes('err_internet')
  ) {
    return 'network_failure';
  }

  if (
    raw.includes('supabase') ||
    raw.includes('postgrest') ||
    raw.includes('rls') ||
    raw.includes('jwt') ||
    raw.includes('401') ||
    raw.includes('403') ||
    raw.includes('500')
  ) {
    return 'backend_failure';
  }

  return 'application_bug';
}

function redactSensitiveText(input: string): string {
  return input
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/eyJ[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/g, '[TOKEN_REDACTED]');
}

export function reportHealthEvent(context: string, error: unknown): HealthEvent {
  const category = classifyHealthError(error);
  const rawMessage = error instanceof Error ? error.message : String(error ?? 'Unknown error');
  const event: HealthEvent = {
    category,
    context,
    message: redactSensitiveText(rawMessage).slice(0, 200),
    timestamp: new Date().toISOString(),
  };

  if (import.meta.env.DEV) {
    console.warn(`[PratibhaScan Health][${event.category}] ${event.context}: ${event.message}`);
  }

  return event;
}
