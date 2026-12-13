import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

/** Contraseña nueva asignada por un administrador (mismas reglas que al crear el usuario). */
export class CambiarPasswordDto {
  @ApiProperty({ example: 'NuevaClave123', minLength: 8, maxLength: 100, description: 'Al menos una letra y un número' })
  @IsString({ message: 'La contraseña es obligatoria' })
  @Length(8, 100, { message: 'La contraseña debe tener entre 8 y 100 caracteres' })
  @Matches(/(?=.*[A-Za-zÁÉÍÓÚáéíóúÑñ])(?=.*\d)/, { message: 'La contraseña debe tener al menos una letra y un número' })
  password!: string;
}
