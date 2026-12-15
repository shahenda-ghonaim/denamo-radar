import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class DraftRequestDto {
  // ------------------------------------------------------------
  // MARK: Description
  // ------------------------------------------------------------
  @ApiProperty({
    example:
      'When I confirm a sales order on the Sales Orders screen, nothing happens. I expected the order to be created.',
    minLength: 20,
    maxLength: 4000,
    description: 'Plain-language description of the problem or idea',
  })
  @IsString()
  @MinLength(20)
  @MaxLength(4000)
  text!: string;
}
