import type { BusinessImpact, RequestType } from '@prisma/client';

export const REQUEST_DRAFT_PROVIDER = Symbol('REQUEST_DRAFT_PROVIDER');

/** Fields a provider can suggest for the New Request form. Null means "no suggestion". */
export interface RequestDraft {
  requestType: RequestType | null;
  title: string | null;
  businessImpact: BusinessImpact | null;
  affectedScreen: string | null;
  stepsToReproduce: string | null;
  actualResult: string | null;
  expectedResult: string | null;
  currentProcessPainPoint: string | null;
  requestedFunctionality: string | null;
  expectedBusinessOutcome: string | null;
}

/**
 * Turns a plain-language description into a suggested request draft.
 * Implementations may be rule-based or backed by a language model. The output
 * is always re-validated by `AiService` before it reaches the client.
 */
export interface RequestDraftProvider {
  draft(text: string): Promise<RequestDraft>;
}
