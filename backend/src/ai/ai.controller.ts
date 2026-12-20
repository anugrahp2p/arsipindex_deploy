import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiRateLimitGuard } from './ai-rate-limit.guard';
import { AiService } from './ai.service';
import { BookDraftDto } from './dto/book-draft.dto';
import { ChatAiDto } from './dto/chat-ai.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard, AiRateLimitGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('book-draft')
  @HttpCode(HttpStatus.OK)
  bookDraft(@Body() dto: BookDraftDto) {
    return this.aiService.draftBook(dto.text);
  }

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  chat(@Req() req: AuthenticatedRequest, @Body() dto: ChatAiDto) {
    return this.aiService.chatWithBooks(req.user.id, dto.message);
  }
}
