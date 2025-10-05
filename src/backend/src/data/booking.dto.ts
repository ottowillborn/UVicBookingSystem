import { BadRequestException } from '@nestjs/common';
import { IsString, IsInt, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator'

export class DtoBooking {
    @IsInt()
    @IsOptional()
    id: number;
    
    @IsInt()
    @IsNotEmpty()
    room_id: number;

    @IsString()
    title: string

    @IsString()
    @IsNotEmpty()
    day: string

    @IsString()
    @IsNotEmpty()
    start_time: string

    @IsString()
    @IsNotEmpty()
    end_time: string

    @IsBoolean()
    @IsNotEmpty()
    active: boolean
}

// can't add a method to a dto class
export function isTimeValid(dto: DtoBooking) {
    return dto.end_time > dto.start_time;
}
