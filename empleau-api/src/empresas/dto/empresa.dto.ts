import { OmitType, PartialType } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { RegistroEmpresaDto } from '../../registro/dto/registro-empresa.dto';

export class ActualizarEmpresaDto extends PartialType(
  OmitType(RegistroEmpresaDto, ['nit', 'email', 'password'] as const),
) {}

export const ESTADOS_REVISION = ['APROBADA', 'RECHAZADA', 'SUSPENDIDA'] as const;

export class CambiarEstadoEmpresaDto {
  @IsIn(ESTADOS_REVISION, { message: 'El estado debe ser APROBADA, RECHAZADA o SUSPENDIDA' })
  estado: (typeof ESTADOS_REVISION)[number];

  @IsOptional()
  @IsString()
  @MaxLength(300)
  motivo?: string;
}
