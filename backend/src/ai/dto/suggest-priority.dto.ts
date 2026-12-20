import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class SuggestPriorityDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}