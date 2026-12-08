import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { EmptyToUndefined } from '../../common/transforms.js';
import { TicketCategory, TicketStatus } from '../../generated/prisma/client.js';

// Optional filters: GET /tickets?status=OPEN&search=оплата&category=BILLING
export class ListTicketsQueryDto {
  @ApiPropertyOptional({ enum: TicketStatus, enumName: 'TicketStatus' })
  @EmptyToUndefined()
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiPropertyOptional({ enum: TicketCategory, enumName: 'TicketCategory' })
  @EmptyToUndefined()
  @IsOptional()
  @IsEnum(TicketCategory)
  category?: TicketCategory;

  @ApiPropertyOptional({ description: 'Case-insensitive search by title' })
  @EmptyToUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;
}
