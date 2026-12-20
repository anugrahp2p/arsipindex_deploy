import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) {}

  async findByBook(userId: string, bookId: string) {
    await this.assertBookOwnership(userId, bookId);
    return this.prisma.note.findMany({
      where: { bookId, userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, bookId: string, dto: CreateNoteDto) {
    await this.assertBookOwnership(userId, bookId);
    return this.prisma.note.create({
      data: {
        bookId,
        userId,
        type: dto.type ?? 'NOTE',
        content: dto.content,
        pageNumber: dto.pageNumber ?? null,
      },
    });
  }

  async update(userId: string, noteId: string, dto: UpdateNoteDto) {
    await this.assertNoteOwnership(userId, noteId);
    const data: Prisma.NoteUpdateInput = {};
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.content !== undefined) data.content = dto.content;
    if (dto.pageNumber !== undefined) data.pageNumber = dto.pageNumber;

    return this.prisma.note.update({
      where: { id: noteId },
      data,
    });
  }

  async remove(userId: string, noteId: string) {
    await this.assertNoteOwnership(userId, noteId);
    await this.prisma.note.delete({ where: { id: noteId } });
  }

  private async assertBookOwnership(userId: string, bookId: string) {
    const book = await this.prisma.book.findFirst({
      where: { id: bookId, userId },
      select: { id: true },
    });
    if (!book) {
      throw new NotFoundException(`Buku ${bookId} tidak ditemukan`);
    }
  }

  private async assertNoteOwnership(userId: string, noteId: string) {
    const note = await this.prisma.note.findFirst({
      where: { id: noteId, userId },
      select: { id: true },
    });
    if (!note) {
      throw new NotFoundException(`Catatan ${noteId} tidak ditemukan`);
    }
  }
}
