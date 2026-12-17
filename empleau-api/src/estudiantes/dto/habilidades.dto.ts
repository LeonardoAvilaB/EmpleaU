import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsString, Length, ValidateNested } from 'class-validator';
import {
  NIVELES_HABILIDAD,
  NIVELES_IDIOMA,
  type NivelHabilidad,
  type NivelIdioma,
} from '../entities/perfil-estudiante.entity';

export class HabilidadDto {
  @IsString()
  @Length(1, 50)
  nombre: string;

  @IsIn(NIVELES_HABILIDAD, { message: 'El nivel debe ser BASICO, INTERMEDIO o AVANZADO' })
  nivel: NivelHabilidad;
}

export class HabilidadesDto {
  @IsArray()
  @ArrayMaxSize(30, { message: 'Se permiten hasta 30 habilidades' })
  @ValidateNested({ each: true })
  @Type(() => HabilidadDto)
  habilidades: HabilidadDto[];
}

export class IdiomaDto {
  @IsString()
  @Length(2, 40)
  idioma: string;

  @IsIn(NIVELES_IDIOMA, { message: 'El nivel debe ser A1, A2, B1, B2, C1, C2 o NATIVO' })
  nivel: NivelIdioma;
}

export class IdiomasDto {
  @IsArray()
  @ArrayMaxSize(10, { message: 'Se permiten hasta 10 idiomas' })
  @ValidateNested({ each: true })
  @Type(() => IdiomaDto)
  idiomas: IdiomaDto[];
}
