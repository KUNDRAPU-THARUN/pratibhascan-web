/**
 * PratibhaScan Web — Advanced Performance Calculation Utilities
 *
 * Pure, deterministic calculations for longitudinal athlete analytics:
 * - Handles missing/non-finite values, zero denominators, and small samples safely.
 * - Refuses to compare incompatible assessment protocols or camera conditions.
 * - Never treats AI confidence as athletic ability.
 */

export interface TimedMetricPoint {
  date: string; // YYYY-MM-DD
  value: number;
  protocolCode: string;
  unit: string;
  cameraCondition?: string;
}

export interface LatestVsPreviousResult {
  latestValue: number;
  previousValue: number;
  latestDate: string;
  previousDate: string;
  absoluteChange: number;
  percentChange: number | null;
  direction: 'improved' | 'declined' | 'steady';
}

/**
 * Computes median of finite numeric values, or null if empty.
 */
export function calculateMedian(values: Array<number | null | undefined>): number | null {
  const valid = values
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    .sort((a, b) => a - b);

  if (valid.length === 0) return null;
  const mid = Math.floor(valid.length / 2);
  const median = valid.length % 2 === 0 ? (valid[mid - 1] + valid[mid]) / 2 : valid[mid];
  return Math.round(median * 100) / 100;
}

/**
 * Checks whether two timed metric points are safe to compare directly.
 */
export function areProtocolsComparable(a: TimedMetricPoint, b: TimedMetricPoint): boolean {
  if (a.protocolCode !== b.protocolCode || a.unit !== b.unit) {
    return false;
  }
  if (a.cameraCondition && b.cameraCondition && a.cameraCondition !== b.cameraCondition) {
    return false;
  }
  return true;
}

/**
 * Filters metric points by inclusive YYYY-MM-DD date range.
 */
export function filterPointsByDateRange(
  points: TimedMetricPoint[],
  startDate?: string,
  endDate?: string
): TimedMetricPoint[] {
  return points
    .filter((p) => Number.isFinite(p.value) && Boolean(p.date))
    .filter((p) => (!startDate || p.date >= startDate) && (!endDate || p.date <= endDate))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Returns the earliest recorded baseline for a single protocol series.
 */
export function calculatePersonalBaseline(
  points: TimedMetricPoint[]
): { baselineValue: number; baselineDate: string; sampleCount: number } | null {
  const valid = filterPointsByDateRange(points);
  if (valid.length === 0) return null;
  return {
    baselineValue: valid[0].value,
    baselineDate: valid[0].date,
    sampleCount: valid.length,
  };
}

/**
 * Computes latest vs previous delta with zero-denominator and compatibility guards.
 */
export function calculateLatestVsPrevious(
  points: TimedMetricPoint[],
  lowerIsBetter: boolean
): LatestVsPreviousResult | null {
  const valid = filterPointsByDateRange(points);
  if (valid.length < 2) return null;

  const previous = valid[valid.length - 2];
  const latest = valid[valid.length - 1];

  if (!areProtocolsComparable(previous, latest)) {
    return null;
  }

  const absoluteChange = Math.round((latest.value - previous.value) * 100) / 100;
  const percentChange =
    Math.abs(previous.value) < 1e-9
      ? null
      : Math.round(((latest.value - previous.value) / Math.abs(previous.value)) * 1000) / 10;

  const improvement = lowerIsBetter
    ? previous.value - latest.value
    : latest.value - previous.value;

  const direction: LatestVsPreviousResult['direction'] =
    Math.abs(improvement) < 0.01 ? 'steady' : improvement > 0 ? 'improved' : 'declined';

  return {
    latestValue: latest.value,
    previousValue: previous.value,
    latestDate: latest.date,
    previousDate: previous.date,
    absoluteChange,
    percentChange,
    direction,
  };
}

/**
 * Computes assessment frequency over a selected period in days.
 */
export function calculateAssessmentFrequency(
  dates: string[],
  periodDays = 90
): { sessionCount: number; per30Days: number } {
  const validDates = dates.filter((d) => typeof d === 'string' && d.trim().length > 0);
  const safeDays = Math.max(1, periodDays);
  const per30Days = Math.round((validDates.length / (safeDays / 30)) * 100) / 100;
  return {
    sessionCount: validDates.length,
    per30Days,
  };
}
