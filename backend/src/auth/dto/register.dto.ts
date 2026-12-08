import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { NormalizeEmail, Trim } from '../../common/transforms.js';

export class RegisterDto {
  @ApiProperty({ example: 'olena@example.com' })
  @NormalizeEmail()
  @IsEmail({}, { message: 'Invalid email' })
  email: string;

  // bcrypt only uses the first 72 bytes of a password
  @ApiProperty({ example: 'password123', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72, { message: 'Password must be at most 72 characters' })
  password: string;

  @ApiProperty({ example: 'Олена', maxLength: 100 })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(100)
  name: string;
}
