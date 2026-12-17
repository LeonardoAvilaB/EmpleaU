import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { SolicitarCodigoDto } from './solicitar-codigo.dto';

export class RegistroEstudianteDto extends SolicitarCodigoDto {
  @IsString()
  @Matches(/^\d{6}$/, { message: 'El código debe tener 6 dígitos' })
  codigo: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72)
  password: string;
}
