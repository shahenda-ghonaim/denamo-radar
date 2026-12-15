import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { GatewayRequestDraftProvider } from './providers/gateway-request-draft.provider.js';
import { MockRequestDraftProvider } from './providers/mock-request-draft.provider.js';
import {
  REQUEST_DRAFT_PROVIDER,
  type RequestDraftProvider,
} from './providers/request-draft.provider.js';

const DEFAULT_MODEL = 'openai/gpt-5.2-fast';

/** Uses the AI gateway when `AI_GATEWAY_API_KEY` is set, otherwise the rule-based mock. */
export function createRequestDraftProvider(): RequestDraftProvider {
  const apiKey = process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) return new MockRequestDraftProvider();

  return new GatewayRequestDraftProvider({
    apiKey,
    model: process.env.AI_GATEWAY_MODEL ?? DEFAULT_MODEL,
    baseUrl: process.env.AI_GATEWAY_BASE_URL,
  });
}

@Module({
  imports: [AuthModule],
  controllers: [AiController],
  providers: [
    AiService,
    { provide: REQUEST_DRAFT_PROVIDER, useFactory: createRequestDraftProvider },
  ],
})
export class AiModule {}
