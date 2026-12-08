import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { NormalizeEmail } from '../../common/transforms.js';

export class LoginDto {
  @ApiProperty({ example: 'support@example.com' })
  @NormalizeEmail()
  @IsEmail({}, { message: 'Invalid email' })
  email: string;

  @ApiProperty({ example: 'support123' })
  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password: string;
}
