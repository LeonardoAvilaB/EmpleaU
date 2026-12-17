import { PartialType } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  MaxLength,
} from 'class-validator';

export class CrearProyectoDto {
  @IsString()
  @Length(2, 120)
  titulo: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string;

  @IsOptional()
  @IsUrl({}, { message: 'La URL del proyecto no es válida' })
  @MaxLength(300)
  url?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(15)
  @IsString({ each: true })
  @Length(1, 40, { each: true })
  tecnologias?: string[];
}

export class ActualizarProyectoDto extends PartialType(CrearProyectoDto) {}
