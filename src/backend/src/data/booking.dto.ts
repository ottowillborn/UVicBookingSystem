import { IsString, IsInt, IsNotEmpty, IsDate } from 'class-validator'

export class DtoBooking {
    @IsInt()
    @IsNotEmpty()
    room_id: number;

    @IsInt()
    @IsNotEmpty()
    user_id: number;

    @IsString()
    title: string

    @IsDate()
    @IsNotEmpty()
    day: string

    @IsString()
    @IsNotEmpty()
    start_time: string

    @IsString()
    @IsNotEmpty()
    end_time: string
}
