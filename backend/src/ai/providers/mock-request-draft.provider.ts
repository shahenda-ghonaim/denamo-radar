import type { RequestDraft, RequestDraftProvider } from './request-draft.provider.js';

const MAX_TITLE_LENGTH = 120;

const DEFECT_PATTERN =
  /\b(bug|error|crash\w*|broken|not working|doesn'?t work|does not work|fail\w*|incorrect|wrong|exception|blank|stuck|freez\w*|missing|can'?t|cannot)\b/i;
const FEATURE_PATTERN =
  /\b(feature|enhancement|improv\w*|would like|would be nice|wish|add|new|automat\w*|allow|should be able|would help)\b/i;
const CRITICAL_PATTERN = /\b(critical|urgent|blocked|blocking|production|all users|cannot work|can'?t work)\b/i;
const HIGH_PATTERN = /\b(many|several|multiple|daily|every day|frequently|often)\b/i;
const LOW_PATTERN = /\b(minor|cosmetic|typo|small|nice to have)\b/i;
const STEP_LINE_PATTERN = /^\s*(?:\d+[.)]|[-*•])\s+(.+)$/;
const STEP_ACTION_PATTERN = /\b(I|we|user)\s+(click|clicked|open|opened|go|went|select|press|tap|enter|submit|create|try|navigate|choose|upload|save|run)\w*/i;
const EXPECTED_PATTERN = /\b(expected|should|supposed to)\b/i;
const ACTUAL_PATTERN =
  /\b(actual|actually|but|instead|however|nothing happens|error|crash\w*|stuck|blank|doesn'?t work|does not work|not working)\b/i;
const RESULT_LABEL_PATTERN = /^(expected|actual)(\s+result)?\s*:\s*/i;
const PAIN_POINT_PATTERN = /\b(currently|today|manually|right now|at the moment|every time|have to|has to|takes|too long|slow)\b/i;
const FUNCTIONALITY_PATTERN = /\b(would like|want|need|should be able|should have|add|allow|support|automat\w*|new)\b/i;
const OUTCOME_PATTERN = /\b(so that|so we|to save|saves?|reduc\w*|increas\w*|faster|prevent\w*|avoid\w*|\d+\s*%|hours?|minutes?)\b/i;
const SCREEN_PATTERN = /\b(?:on|in|at|from)\s+the\s+([\w&\s>-]{2,60}?)\s+(?:screen|page|tab|form)\b/i;

/**
 * Rule-based stand-in for a language model. It needs no API key, so the draft
 * feature works end to end in development. Replace it with a model-backed
 * provider by changing the `useClass` in `AiModule`.
 */
export class MockRequestDraftProvider implements RequestDraftProvider {
  async draft(text: string): Promise<RequestDraft> {
    const sentences = splitSentences(text);
    const requestType = detectRequestType(text);
    const used = new Set<string>();

    // Returns the first unused sentence matching the pattern, so one sentence never fills two fields.
    const pick = (pattern: RegExp): string | null => {
      const sentence = sentences.find((s) => !used.has(s) && pattern.test(s));
      if (!sentence) return null;
      used.add(sentence);
      return sentence.replace(RESULT_LABEL_PATTERN, '');
    };

    const draft: RequestDraft = {
      requestType,
      title: truncateAtWord(sentences[0] ?? text, MAX_TITLE_LENGTH),
      businessImpact: detectBusinessImpact(text),
      affectedScreen: null,
      stepsToReproduce: null,
      actualResult: null,
      expectedResult: null,
      currentProcessPainPoint: null,
      requestedFunctionality: null,
      expectedBusinessOutcome: null,
    };

    if (requestType === 'DEFECT') {
      const stepSentences = sentences.filter((s) => STEP_LINE_PATTERN.test(s) || STEP_ACTION_PATTERN.test(s));
      stepSentences.forEach((s) => used.add(s));
      draft.affectedScreen = detectScreen(text);
      draft.stepsToReproduce = formatSteps(stepSentences);
      draft.expectedResult = pick(EXPECTED_PATTERN);
      draft.actualResult = pick(ACTUAL_PATTERN);
    }

    if (requestType === 'FEATURE') {
      draft.currentProcessPainPoint = pick(PAIN_POINT_PATTERN);
      draft.requestedFunctionality = pick(FUNCTIONALITY_PATTERN);
      draft.expectedBusinessOutcome = pick(OUTCOME_PATTERN);
    }

    return draft;
  }
}

// ------------------------------------------------------------
// MARK: Detection Helpers
// ------------------------------------------------------------
// Lines are split first so list items like "1. Open page" stay whole.
function splitSentences(text: string): string[] {
  return text
    .split('\n')
    .flatMap((line) => (STEP_LINE_PATTERN.test(line) ? [line] : line.split(/(?<=[.!?])\s+/)))
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function truncateAtWord(value: string, max: number): string {
  const trimmed = value.trim().replace(/[.!?]+$/, '');
  if (trimmed.length <= max) return trimmed;
  const cut = trimmed.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
}

function detectRequestType(text: string): RequestDraft['requestType'] {
  if (DEFECT_PATTERN.test(text)) return 'DEFECT';
  if (FEATURE_PATTERN.test(text)) return 'FEATURE';
  return null;
}

function detectBusinessImpact(text: string): RequestDraft['businessImpact'] {
  if (CRITICAL_PATTERN.test(text)) return 'CRITICAL';
  if (HIGH_PATTERN.test(text)) return 'HIGH';
  if (LOW_PATTERN.test(text)) return 'LOW';
  return null;
}

function detectScreen(text: string): string | null {
  const match = text.match(SCREEN_PATTERN);
  return match ? match[1].trim() : null;
}

function formatSteps(stepSentences: string[]): string | null {
  if (stepSentences.length === 0) return null;
  return stepSentences
    .map((sentence, index) => `${index + 1}. ${sentence.match(STEP_LINE_PATTERN)?.[1] ?? sentence}`)
    .join('\n');
}
