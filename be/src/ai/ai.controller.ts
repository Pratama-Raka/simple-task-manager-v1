import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { AiService } from './ai.service.js';
import { SuggestPriorityDto } from './dto/suggest-priority.dto.js';

@Controller('ai')
@UseGuards(AuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggest-priority')
  suggestPriority(@Body() dto: SuggestPriorityDto) {
    return this.aiService.suggestPriority(dto);
  }
}
