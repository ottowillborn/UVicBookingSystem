import { IsDateString, IsInt, IsString } from 'class-validator';

export class CreateBookingDto {
  @IsDateString()
  date!: string;               

  @IsString()
  time!: string;               
  @IsString()
  endTime!: string;            

  @IsString()
  title!: string;

  @IsInt()
  roomId!: number;
}
