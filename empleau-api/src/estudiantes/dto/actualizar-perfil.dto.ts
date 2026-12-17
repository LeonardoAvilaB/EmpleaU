import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class EnlacesDto {
  @IsOptional()
  @IsUrl({}, { message: 'El enlace de LinkedIn no es válido' })
  linkedin?: string;

  @IsOptional()
  @IsUrl({}, { message: 'El enlace de GitHub no es válido' })
  github?: string;

  @IsOptional()
  @IsUrl({}, { message: 'El enlace del portafolio no es válido' })
  portafolio?: string;
}

export class ActualizarPerfilDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  titular?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  resumen?: string;

  @IsOptional()
  @Matches(/^[0-9+\s-]{6,30}$/, { message: 'El teléfono no es válido' })
  telefono?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  ciudad?: string;

  @IsOptional()
  @IsBoolean({ message: 'visible debe ser true o false' })
  visible?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => EnlacesDto)
  enlaces?: EnlacesDto;
}
