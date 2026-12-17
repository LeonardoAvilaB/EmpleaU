import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { UsuarioActual } from '../common/decorators/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { ActualizarEmpresaDto } from './dto/empresa.dto';
import { EmpresasService } from './empresas.service';

@ApiTags('empresas')
@Roles('EMPRESA')
@Controller('empresas/me')
export class EmpresasController {
  constructor(private readonly empresasService: EmpresasService) {}

  @Get()
  @ApiOperation({ summary: 'Datos y estado de aprobación de la empresa' })
  ver(@UsuarioActual() usuario: UsuarioAutenticado) {
    return this.empresasService.verPropia(usuario.sub);
  }

  @Patch()
  @ApiOperation({ summary: 'Actualiza los datos de la empresa (no el NIT)' })
  actualizar(@UsuarioActual() usuario: UsuarioAutenticado, @Body() dto: ActualizarEmpresaDto) {
    return this.empresasService.actualizar(usuario.sub, dto);
  }
}
