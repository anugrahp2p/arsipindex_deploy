import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export const CHAT_MESSAGE_MIN = 2;
export const CHAT_MESSAGE_MAX = 500;

export class ChatAiDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'message harus berupa teks' })
  @MinLength(CHAT_MESSAGE_MIN, {
    message: `message minimal ${CHAT_MESSAGE_MIN} karakter`,
  })
  @MaxLength(CHAT_MESSAGE_MAX, {
    message: `message maksimal ${CHAT_MESSAGE_MAX} karakter`,
  })
  message: string;
}
