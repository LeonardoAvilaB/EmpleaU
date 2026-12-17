import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegistroEmpresaDto {
  @IsString()
  @IsNotEmpty({ message: 'La razón social es obligatoria' })
  @MaxLength(150)
  razonSocial: string;

  @Matches(/^\d{5,20}$/, { message: 'El NIT debe tener entre 5 y 20 dígitos' })
  nit: string;

  @IsString()
  @IsNotEmpty({ message: 'El rubro es obligatorio' })
  @MaxLength(80)
  rubro: string;

  @IsString()
  @IsNotEmpty({ message: 'La ciudad es obligatoria' })
  @MaxLength(80)
  ciudad: string;

  @IsOptional()
  @IsUrl({}, { message: 'El sitio web no es una URL válida' })
  @MaxLength(200)
  sitioWeb?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string;

  @IsString()
  @IsNotEmpty({ message: 'El nombre de contacto es obligatorio' })
  @MaxLength(120)
  contactoNombre: string;

  @IsOptional()
  @Matches(/^[0-9+\s-]{6,30}$/, { message: 'El teléfono no es válido' })
  telefono?: string;

  @IsEmail({}, { message: 'El correo no es válido' })
  @MaxLength(150)
  email: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72)
  password: string;
}
