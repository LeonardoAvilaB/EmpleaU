import { IsString, Matches } from 'class-validator';

export class SolicitarCodigoDto {
  @IsString()
  @Matches(/^[0-9A-Za-z-]{4,20}$/, { message: 'El documento debe tener entre 4 y 20 caracteres alfanuméricos' })
  documento: string;
}
