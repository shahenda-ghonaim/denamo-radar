import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthorizationGuard } from '@nestjs/authorization';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RequirePermission } from '../auth/permissions/permission.policy.js';
import { Permission } from '../auth/permissions/permissions.constants.js';
import { DraftRequestDto } from './dto/draft-request.dto.js';
import { AiService } from './ai.service.js';

@ApiTags('AI')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AuthorizationGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // ------------------------------------------------------------
  // MARK: Draft Request From Description
  // ------------------------------------------------------------
  @Post('request-draft')
  @RequirePermission(Permission.REQUESTS_CREATE)
  @ApiOperation({
    summary: 'Suggest New Request form values from a plain-language description. Nothing is saved.',
  })
  @ApiResponse({ status: 201, description: 'Suggested draft and missing fields' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  draftRequest(@Body() dto: DraftRequestDto) {
    return this.aiService.draftRequest(dto.text);
  }
}
