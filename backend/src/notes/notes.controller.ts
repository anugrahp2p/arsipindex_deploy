import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NotesService } from './notes.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get('books/:id/notes')
  findByBook(@Req() req: AuthenticatedRequest, @Param('id') bookId: string) {
    return this.notesService.findByBook(req.user.id, bookId);
  }

  @Post('books/:id/notes')
  create(
    @Req() req: AuthenticatedRequest,
    @Param('id') bookId: string,
    @Body() dto: CreateNoteDto,
  ) {
    return this.notesService.create(req.user.id, bookId, dto);
  }

  @Patch('notes/:noteId')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('noteId') noteId: string,
    @Body() dto: UpdateNoteDto,
  ) {
    return this.notesService.update(req.user.id, noteId, dto);
  }

  @Delete('notes/:noteId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Req() req: AuthenticatedRequest, @Param('noteId') noteId: string) {
    return this.notesService.remove(req.user.id, noteId);
  }
}
