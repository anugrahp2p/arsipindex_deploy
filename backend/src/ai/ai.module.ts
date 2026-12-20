import { Module } from '@nestjs/common';
import { AiRateLimitGuard } from './ai-rate-limit.guard';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  controllers: [AiController],
  providers: [AiService, AiRateLimitGuard],
})
export class AiModule {}
