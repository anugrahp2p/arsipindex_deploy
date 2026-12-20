import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export const BOOK_DRAFT_MIN = 5;
export const BOOK_DRAFT_MAX = 1000;

/**
 * Input endpoint POST /ai/book-draft.
 * Batas panjang dipasang SEBELUM teks dikirim ke provider AI (mengurangi biaya,
 * ruang untuk prompt injection panjang, dan risiko penyalahgunaan kuota).
 */
export class BookDraftDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'text harus berupa teks' })
  @MinLength(BOOK_DRAFT_MIN, {
    message: `text minimal ${BOOK_DRAFT_MIN} karakter`,
  })
  @MaxLength(BOOK_DRAFT_MAX, {
    message: `text maksimal ${BOOK_DRAFT_MAX} karakter`,
  })
  text: string;
}
