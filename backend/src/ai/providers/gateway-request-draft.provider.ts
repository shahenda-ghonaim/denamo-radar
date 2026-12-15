import type { RequestDraft, RequestDraftProvider } from './request-draft.provider.js';

const DEFAULT_BASE_URL = 'https://ai-gateway.vercel.sh/v1';
const REQUEST_TIMEOUT_MS = 20_000;

const SYSTEM_PROMPT = `You help employees fill in a software request form for Denamo Radar.
Read the user's description and reply with a JSON object with exactly these keys:
- requestType: "DEFECT" for a bug or something not working, "FEATURE" for a new or improved capability, or null if unclear
- title: a short summary of at most 120 characters, or null
- businessImpact: "CRITICAL", "HIGH", "MEDIUM", "LOW", or null
- affectedScreen: the screen, page or function where the problem happens, or null
- stepsToReproduce: numbered steps as one string, or null
- actualResult: what happens, or null
- expectedResult: what should happen, or null
- currentProcessPainPoint: how the work is done today, or null
- requestedFunctionality: what is being asked for, or null
- expectedBusinessOutcome: the benefit, or null
For DEFECT set every FEATURE field to null. For FEATURE set every DEFECT field to null.
Use only what the user wrote and do not invent details. Reply with JSON only.`;

export interface GatewayRequestDraftOptions {
  apiKey: string;
  model: string;
  baseUrl?: string;
}

/** Calls an OpenAI-compatible chat endpoint (Vercel AI Gateway by default). */
export class GatewayRequestDraftProvider implements RequestDraftProvider {
  constructor(private readonly options: GatewayRequestDraftOptions) {}

  async draft(text: string): Promise<RequestDraft> {
    const baseUrl = this.options.baseUrl ?? DEFAULT_BASE_URL;
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.options.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: text },
        ],
        response_format: { type: 'json_object' },
        max_completion_tokens: 1200,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`AI gateway responded with status ${response.status}`);
    }

    const body = (await response.json()) as {
      choices?: { message?: { content?: string | null } }[];
    };
    const content = body.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('AI gateway returned no content');
    }
    return JSON.parse(content) as RequestDraft;
  }
}
