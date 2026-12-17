import { PartialType } from '@nestjs/swagger';
import { IsDateString, IsIn, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { TIPOS_EXPERIENCIA, type TipoExperiencia } from '../entities/experiencia.entity';

export class CrearExperienciaDto {
  @IsIn(TIPOS_EXPERIENCIA, { message: 'El tipo debe ser LABORAL, PASANTIA, VOLUNTARIADO o PROYECTO' })
  tipo: TipoExperiencia;

  @IsString()
  @Length(2, 120)
  cargo: string;

  @IsString()
  @Length(2, 150)
  organizacion: string;

  @IsDateString({}, { message: 'fechaInicio debe tener el formato AAAA-MM-DD' })
  fechaInicio: string;

  @IsOptional()
  @IsDateString({}, { message: 'fechaFin debe tener el formato AAAA-MM-DD' })
  fechaFin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string;
}

export class ActualizarExperienciaDto extends PartialType(CrearExperienciaDto) {}
