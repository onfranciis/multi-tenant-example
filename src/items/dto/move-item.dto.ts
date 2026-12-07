import { IsNotEmpty, IsString } from 'class-validator';

export class MoveItemDto {
  @IsString()
  @IsNotEmpty()
  menuId: string;
}
