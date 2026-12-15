import { Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { BusinessImpact, RequestType } from '@prisma/client';
import {
  REQUEST_DRAFT_PROVIDER,
  type RequestDraft,
  type RequestDraftProvider,
} from './providers/request-draft.provider.js';

const MAX_TITLE_LENGTH = 200;
const MAX_FIELD_LENGTH = 2000;

const DEFECT_FIELDS: (keyof RequestDraft)[] = [
  'affectedScreen',
  'stepsToReproduce',
  'actualResult',
  'expectedResult',
];
const FEATURE_FIELDS: (keyof RequestDraft)[] = [
  'currentProcessPainPoint',
  'requestedFunctionality',
  'expectedBusinessOutcome',
];

export interface RequestDraftResponse {
  draft: RequestDraft;
  /** Form field names that still need the user's input. */
  missingFields: (keyof RequestDraft)[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    @Inject(REQUEST_DRAFT_PROVIDER)
    private readonly requestDraftProvider: RequestDraftProvider,
  ) {}

  async draftRequest(text: string): Promise<RequestDraftResponse> {
    let suggestion: RequestDraft;
    try {
      suggestion = await this.requestDraftProvider.draft(text);
    } catch (error) {
      this.logger.error('Request draft provider failed', error instanceof Error ? error.stack : String(error));
      throw new ServiceUnavailableException('AI drafting is unavailable right now. You can fill in the form manually.');
    }

    // Provider output is untrusted (a language model can return anything), so it is validated here.
    const draft = sanitizeDraft(suggestion);
    return { draft, missingFields: findMissingFields(draft) };
  }
}

// ------------------------------------------------------------
// MARK: Validation
// ------------------------------------------------------------
function sanitizeDraft(raw: RequestDraft): RequestDraft {
  const clean = (value: string | null, max: number): string | null => {
    const trimmed = value?.trim();
    return trimmed ? trimmed.slice(0, max) : null;
  };
  const requestType = Object.values(RequestType).includes(raw.requestType as RequestType)
    ? raw.requestType
    : null;
  const businessImpact = Object.values(BusinessImpact).includes(raw.businessImpact as BusinessImpact)
    ? raw.businessImpact
    : null;
  const isDefect = requestType === RequestType.DEFECT;
  const isFeature = requestType === RequestType.FEATURE;

  return {
    requestType,
    title: clean(raw.title, MAX_TITLE_LENGTH),
    businessImpact,
    affectedScreen: isDefect ? clean(raw.affectedScreen, MAX_FIELD_LENGTH) : null,
    stepsToReproduce: isDefect ? clean(raw.stepsToReproduce, MAX_FIELD_LENGTH) : null,
    actualResult: isDefect ? clean(raw.actualResult, MAX_FIELD_LENGTH) : null,
    expectedResult: isDefect ? clean(raw.expectedResult, MAX_FIELD_LENGTH) : null,
    currentProcessPainPoint: isFeature ? clean(raw.currentProcessPainPoint, MAX_FIELD_LENGTH) : null,
    requestedFunctionality: isFeature ? clean(raw.requestedFunctionality, MAX_FIELD_LENGTH) : null,
    expectedBusinessOutcome: isFeature ? clean(raw.expectedBusinessOutcome, MAX_FIELD_LENGTH) : null,
  };
}

function findMissingFields(draft: RequestDraft): (keyof RequestDraft)[] {
  const typeFields =
    draft.requestType === RequestType.DEFECT
      ? DEFECT_FIELDS
      : draft.requestType === RequestType.FEATURE
        ? FEATURE_FIELDS
        : [];
  const requiredFields: (keyof RequestDraft)[] = ['requestType', 'title', 'businessImpact', ...typeFields];
  return requiredFields.filter((field) => draft[field] === null);
}
