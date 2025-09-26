// CreateUser object structure
export class CreateUserDto {
  user_email: string;
  password: string;
  user_permission: 'basic' | 'registrar';
}