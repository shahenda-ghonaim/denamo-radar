import type { BusinessImpact, RequestType } from './Request';

/** Suggested form values returned by the AI draft endpoint. Null means no suggestion. */
export type RequestDraft = {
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
};

export type RequestDraftField = keyof RequestDraft;

export type RequestDraftResponse = {
    draft: RequestDraft;
    missingFields: RequestDraftField[];
};
