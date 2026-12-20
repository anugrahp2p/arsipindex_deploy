import { NoteType } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class CreateNoteDto {
  @IsOptional()
  @IsEnum(NoteType, { message: 'Jenis harus NOTE atau QUOTE' })
  type?: NoteType;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1, { message: 'Isi catatan tidak boleh kosong' })
  @MaxLength(5000, { message: 'Isi catatan maksimal 5000 karakter' })
  content: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @Transform(({ value }) =>
    typeof value === 'string' ? parseInt(value, 10) : value,
  )
  @IsInt({ message: 'Nomor halaman harus berupa angka' })
  @Min(1, { message: 'Nomor halaman minimal 1' })
  @Max(100000, { message: 'Nomor halaman tidak valid' })
  pageNumber?: number | null;
}
