import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/transforms.js';

export class CreateMessageDto {
  @ApiProperty({ example: 'Перевіряємо. Яка картка: Visa чи Mastercard?', maxLength: 5000 })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Message cannot be empty' })
  @MaxLength(5000)
  body: string;
}
