import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'demo@sevilla.local', maxLength: 160 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(160, { message: 'El email no puede superar 160 caracteres' })
  email!: string;

  @ApiProperty({ example: 'Demo1234!', maxLength: 100 })
  @IsString({ message: 'La contraseña es obligatoria' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MaxLength(100, { message: 'La contraseña no puede superar 100 caracteres' })
  password!: string;
}
