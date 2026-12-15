import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RequestDraft, RequestDraftProvider } from './providers/request-draft.provider.js';
import { REQUEST_DRAFT_PROVIDER } from './providers/request-draft.provider.js';
import { MockRequestDraftProvider } from './providers/mock-request-draft.provider.js';
import { AiService } from './ai.service.js';

const emptyDraft: RequestDraft = {
  requestType: null,
  title: null,
  businessImpact: null,
  affectedScreen: null,
  stepsToReproduce: null,
  actualResult: null,
  expectedResult: null,
  currentProcessPainPoint: null,
  requestedFunctionality: null,
  expectedBusinessOutcome: null,
};

describe('AiService', () => {
  let provider: { draft: ReturnType<typeof vi.fn> };
  let service: AiService;

  beforeEach(() => {
    provider = { draft: vi.fn() };
    service = new AiService(provider as RequestDraftProvider);
  });

  it('resolves the provider token through Nest DI', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: REQUEST_DRAFT_PROVIDER, useClass: MockRequestDraftProvider },
      ],
    }).compile();

    const result = await moduleRef
      .get(AiService)
      .draftRequest('Bug: the save button does nothing on the order screen.');

    expect(result.draft.requestType).toBe('DEFECT');
  });

  it('lists the missing fields for a defect draft', async () => {
    provider.draft.mockResolvedValue({
      ...emptyDraft,
      requestType: 'DEFECT',
      title: 'Invoice total is wrong',
      businessImpact: 'HIGH',
    });

    const result = await service.draftRequest('Invoice total is wrong on the invoice page.');

    expect(result.missingFields).toEqual([
      'affectedScreen',
      'stepsToReproduce',
      'actualResult',
      'expectedResult',
    ]);
  });

  it('reports only the request type when no type was detected', async () => {
    provider.draft.mockResolvedValue(emptyDraft);

    const result = await service.draftRequest('Please review the invoice page layout.');

    expect(result.missingFields).toEqual(['requestType', 'title', 'businessImpact']);
  });

  it('returns 503 instead of leaking provider errors when drafting fails', async () => {
    provider.draft.mockRejectedValue(new Error('network down'));

    await expect(service.draftRequest('A description that is long enough.')).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('drops values outside the allowed enums', async () => {
    provider.draft.mockResolvedValue({
      ...emptyDraft,
      requestType: 'SOMETHING_ELSE' as RequestDraft['requestType'],
      businessImpact: 'URGENT' as RequestDraft['businessImpact'],
      title: 'Valid title',
    });

    const result = await service.draftRequest('A description that is long enough.');

    expect(result.draft.requestType).toBeNull();
    expect(result.draft.businessImpact).toBeNull();
    expect(result.draft.title).toBe('Valid title');
  });

  it('clears defect fields when the draft is a feature request', async () => {
    provider.draft.mockResolvedValue({
      ...emptyDraft,
      requestType: 'FEATURE',
      affectedScreen: 'Sales Orders',
      requestedFunctionality: 'Show a credit warning',
    });

    const result = await service.draftRequest('A description that is long enough.');

    expect(result.draft.affectedScreen).toBeNull();
    expect(result.draft.requestedFunctionality).toBe('Show a credit warning');
  });

  it('trims whitespace and truncates overly long text', async () => {
    provider.draft.mockResolvedValue({
      ...emptyDraft,
      requestType: 'FEATURE',
      title: `  ${'x'.repeat(300)}  `,
    });

    const result = await service.draftRequest('A description that is long enough.');

    expect(result.draft.title).toHaveLength(200);
  });
});
