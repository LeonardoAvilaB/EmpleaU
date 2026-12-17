import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { CambiarEstadoEmpresaDto } from './dto/empresa.dto';
import { EmpresasService } from './empresas.service';
import { ESTADOS_EMPRESA, type EstadoEmpresa } from './entities/empresa.entity';

@ApiTags('administración')
@Roles('ADMIN')
@Controller('admin/empresas')
export class AdminEmpresasController {
  constructor(private readonly empresasService: EmpresasService) {}

  @Get()
  @ApiQuery({ name: 'estado', required: false, enum: ESTADOS_EMPRESA })
  @ApiOperation({ summary: 'Lista las empresas, opcionalmente por estado' })
  listar(@Query('estado') estado?: string) {
    const filtro = ESTADOS_EMPRESA.includes(estado as EstadoEmpresa) ? (estado as EstadoEmpresa) : undefined;
    return this.empresasService.listar(filtro);
  }

  @Patch(':id/estado')
  @ApiOperation({ summary: 'Aprueba, rechaza o suspende una empresa' })
  cambiarEstado(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CambiarEstadoEmpresaDto) {
    return this.empresasService.cambiarEstado(id, dto);
  }
}
