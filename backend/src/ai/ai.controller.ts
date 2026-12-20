import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiRateLimitGuard } from './ai-rate-limit.guard';
import { AiService } from './ai.service';
import { BookDraftDto } from './dto/book-draft.dto';
import { ChatAiDto } from './dto/chat-ai.dto';

// Urutan guard penting: autentikasi dulu, baru pembatasan laju per pengguna.
@Controller('ai')
@UseGuards(JwtAuthGuard, AiRateLimitGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // Tidak membuat data apa pun di server -> 200, bukan 201.
  @Post('book-draft')
  @HttpCode(HttpStatus.OK)
  bookDraft(@Body() dto: BookDraftDto) {
    return this.aiService.draftBook(dto.text);
  }

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  chat(@Body() dto: ChatAiDto) {
    return this.aiService.chatWithBooks(dto.message);
  }
}
