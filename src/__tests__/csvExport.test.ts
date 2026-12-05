import { describe, it, expect } from 'vitest';
import { escapeCsvCell } from '@/lib/csvExport';

describe('PratibhaScan CSV Export Escaping', () => {
  it('neutralizes formula injection prefixes (=, +, -, @)', () => {
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell('+1234')).toBe("'+1234");
    expect(escapeCsvCell('-1234')).toBe("'-1234");
    expect(escapeCsvCell('@cmd')).toBe("'@cmd");
  });

  it('quotes cells containing commas or double quotes', () => {
    expect(escapeCsvCell('Bengaluru, Karnataka')).toBe('"Bengaluru, Karnataka"');
    expect(escapeCsvCell('Coach "Vikram"')).toBe('"Coach ""Vikram"""');
  });

  it('handles null and undefined safely', () => {
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(undefined)).toBe('');
  });
});
