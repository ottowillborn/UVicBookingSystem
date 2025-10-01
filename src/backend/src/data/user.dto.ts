import { IsString, IsInt, IsNotEmpty, IsOptional, IsIn } from 'class-validator'

export class DtoUser {
    @IsString()
    @IsNotEmpty()
    user_email: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsString()
    @IsNotEmpty()
    @IsIn(['basic', 'registrar', 'admin'])
    user_permission: string;

    @IsInt()
    @IsOptional()
    id?: number;
}
