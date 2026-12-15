import type { RequestDraftField } from '../types/RequestDraft';

export const DRAFT_TEXT_MIN_LENGTH = 20;
export const DRAFT_TEXT_MAX_LENGTH = 4000;

export const draftFieldLabels: Record<RequestDraftField, string> = {
    requestType: 'Request type',
    title: 'Request title',
    businessImpact: 'Business impact',
    affectedScreen: 'Affected screen / function',
    stepsToReproduce: 'Steps to reproduce',
    actualResult: 'Actual result',
    expectedResult: 'Expected result',
    currentProcessPainPoint: 'Current process / pain point',
    requestedFunctionality: 'Requested functionality',
    expectedBusinessOutcome: 'Expected business outcome',
};
