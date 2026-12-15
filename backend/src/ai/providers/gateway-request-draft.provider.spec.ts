import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GatewayRequestDraftProvider } from './gateway-request-draft.provider.js';

describe('GatewayRequestDraftProvider', () => {
  const fetchMock = vi.fn();
  const provider = new GatewayRequestDraftProvider({
    apiKey: 'test-key',
    model: 'openai/gpt-5.2-fast',
  });

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('sends the model and key to the chat endpoint and parses the JSON reply', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ requestType: 'DEFECT', title: 'Save fails' }) } }],
        }),
        { status: 200 },
      ),
    );

    const draft = await provider.draft('Saving an order fails on the order screen.');

    expect(draft).toEqual({ requestType: 'DEFECT', title: 'Save fails' });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://ai-gateway.vercel.sh/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer test-key');
    expect(JSON.parse(init.body).model).toBe('openai/gpt-5.2-fast');
  });

  it('throws when the gateway responds with an error status', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 401 }));

    await expect(provider.draft('Some description of a problem.')).rejects.toThrow('status 401');
  });

  it('throws when the reply has no content', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ choices: [] }), { status: 200 }));

    await expect(provider.draft('Some description of a problem.')).rejects.toThrow('no content');
  });
});
