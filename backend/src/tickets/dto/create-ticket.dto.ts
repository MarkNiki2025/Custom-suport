import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../common/transforms.js';
import { TicketCategory } from '../../generated/prisma/client.js';

export class CreateTicketDto {
  @ApiProperty({ example: 'Не проходить оплата', minLength: 3, maxLength: 200 })
  @Trim()
  @IsString()
  @MinLength(3, { message: 'Title must be at least 3 characters' })
  @MaxLength(200)
  title: string;

  @ApiProperty({ example: 'Після оплати бачу помилку.', maxLength: 5000 })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  @MaxLength(5000)
  description: string;

  @ApiProperty({ enum: TicketCategory, enumName: 'TicketCategory' })
  @IsEnum(TicketCategory)
  category: TicketCategory;
}
