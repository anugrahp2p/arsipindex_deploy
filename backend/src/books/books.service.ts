import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { UpdateBookDto } from './dto/update-book.dto';

const BOOK_INCLUDE = {
  _count: { select: { notes: true } },
} as const;

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string, query: QueryBooksDto = {}) {
    const { status, category, search } = query;
    const where: Prisma.BookWhereInput = {
      userId,
      ...(status && { status }),
      ...(category && { category }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { author: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };
    return this.prisma.book.findMany({
      where,
      include: BOOK_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const book = await this.prisma.book.findFirst({
      where: { id, userId },
      include: BOOK_INCLUDE,
    });
    if (!book) throw new NotFoundException(`Buku ${id} tidak ditemukan`);
    return book;
  }

  create(userId: string, dto: CreateBookDto) {
    return this.prisma.book.create({
      data: { ...dto, userId },
      include: BOOK_INCLUDE,
    });
  }

  async update(userId: string, id: string, dto: UpdateBookDto) {
    await this.assertOwnership(userId, id);
    return this.prisma.book.update({
      where: { id },
      data: dto,
      include: BOOK_INCLUDE,
    });
  }

  async remove(userId: string, id: string) {
    await this.assertOwnership(userId, id);
    await this.prisma.book.delete({ where: { id } });
  }

  async getStats(userId: string) {
    const [total, selesai, sedang, rencana] = await this.prisma.$transaction([
      this.prisma.book.count({ where: { userId } }),
      this.prisma.book.count({ where: { userId, status: 'selesai' } }),
      this.prisma.book.count({ where: { userId, status: 'sedang' } }),
      this.prisma.book.count({ where: { userId, status: 'rencana' } }),
    ]);
    return { total, selesai, sedang, rencana };
  }

  private async assertOwnership(userId: string, bookId: string) {
    const book = await this.prisma.book.findFirst({
      where: { id: bookId, userId },
      select: { id: true },
    });
    if (!book) throw new NotFoundException(`Buku ${bookId} tidak ditemukan`);
  }
}
