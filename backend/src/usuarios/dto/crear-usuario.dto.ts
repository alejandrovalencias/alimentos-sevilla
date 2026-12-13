import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsString, Length, Matches, MaxLength } from 'class-validator';
import { Rol, ROLES } from '../../common/catalogos';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CrearUsuarioDto {
  @ApiProperty({ example: 'operador@sevilla.local', maxLength: 160 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(160, { message: 'El email no puede superar 160 caracteres' })
  email!: string;

  @ApiProperty({ example: 'Operador de planta', minLength: 2, maxLength: 120 })
  @Transform(recortar)
  @IsString({ message: 'El nombre es obligatorio' })
  @Length(2, 120, { message: 'El nombre debe tener entre 2 y 120 caracteres' })
  nombre!: string;

  @ApiProperty({ example: 'Operador123', minLength: 8, maxLength: 100, description: 'Al menos una letra y un número' })
  @IsString({ message: 'La contraseña es obligatoria' })
  @Length(8, 100, { message: 'La contraseña debe tener entre 8 y 100 caracteres' })
  @Matches(/(?=.*[A-Za-zÁÉÍÓÚáéíóúÑñ])(?=.*\d)/, { message: 'La contraseña debe tener al menos una letra y un número' })
  password!: string;

  @ApiProperty({ enum: ROLES, example: 'usuario' })
  @IsIn(ROLES, { message: `El rol debe ser uno de: ${ROLES.join(', ')}` })
  rol!: Rol;
}
