import { describe, expect, it } from 'vitest';
import { MockRequestDraftProvider } from './mock-request-draft.provider.js';

describe('MockRequestDraftProvider', () => {
  const provider = new MockRequestDraftProvider();

  it('drafts a defect with numbered steps, expected and actual results', async () => {
    const draft = await provider.draft(
      [
        'Sales order confirmation fails on the Sales Orders screen.',
        '1. Open Sales Orders',
        '2. Create a new SO',
        '3. Click Confirm',
        'Expected: the sales order is created and shows an SO number.',
        'Actual: the screen keeps loading and nothing is created.',
      ].join('\n'),
    );

    expect(draft.requestType).toBe('DEFECT');
    expect(draft.title).toBe('Sales order confirmation fails on the Sales Orders screen');
    expect(draft.affectedScreen).toBe('Sales Orders');
    expect(draft.stepsToReproduce).toBe('1. Open Sales Orders\n2. Create a new SO\n3. Click Confirm');
    expect(draft.expectedResult).toBe('the sales order is created and shows an SO number.');
    expect(draft.actualResult).toBe('the screen keeps loading and nothing is created.');
  });

  it('leaves defect-only fields empty for a feature request', async () => {
    const draft = await provider.draft(
      [
        'Sales reps currently export CSV files manually to check customer credit limits.',
        'We would like a credit limit warning on the order screen.',
        'This should reduce approval delays by 40%.',
      ].join(' '),
    );

    expect(draft.requestType).toBe('FEATURE');
    expect(draft.currentProcessPainPoint).toBe('Sales reps currently export CSV files manually to check customer credit limits.');
    expect(draft.requestedFunctionality).toBe('We would like a credit limit warning on the order screen.');
    expect(draft.expectedBusinessOutcome).toBe('This should reduce approval delays by 40%.');
    expect(draft.stepsToReproduce).toBeNull();
    expect(draft.actualResult).toBeNull();
    expect(draft.affectedScreen).toBeNull();
  });

  it('detects critical impact from wording about all users', async () => {
    const draft = await provider.draft('Bug: the order screen is blocked for all users.');

    expect(draft.requestType).toBe('DEFECT');
    expect(draft.businessImpact).toBe('CRITICAL');
  });

  it('returns no request type when the text has no defect or feature signals', async () => {
    const draft = await provider.draft('Please review the invoice page layout.');

    expect(draft.requestType).toBeNull();
    expect(draft.businessImpact).toBeNull();
    expect(draft.title).toBe('Please review the invoice page layout');
    expect(draft.stepsToReproduce).toBeNull();
  });

  it('truncates long titles at a word boundary', async () => {
    const draft = await provider.draft(`Bug ${'word '.repeat(60)}`);

    expect(draft.title!.length).toBeLessThanOrEqual(120);
    expect(draft.title!.endsWith('word')).toBe(true);
  });
});
