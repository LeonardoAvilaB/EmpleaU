import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { RegistroEmpresaDto } from './dto/registro-empresa.dto';
import { RegistroEstudianteDto } from './dto/registro-estudiante.dto';
import { SolicitarCodigoDto } from './dto/solicitar-codigo.dto';
import { RegistroService } from './registro.service';

@ApiTags('registro')
@Public()
@Controller('registro')
export class RegistroController {
  constructor(private readonly registroService: RegistroService) {}

  @Post('estudiantes/codigo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verifica el documento en UniConnect y envía un código al correo institucional',
  })
  solicitarCodigo(@Body() dto: SolicitarCodigoDto) {
    return this.registroService.solicitarCodigo(dto.documento);
  }

  @Post('estudiantes')
  @ApiOperation({ summary: 'Crea la cuenta del estudiante con el código recibido' })
  registrarEstudiante(@Body() dto: RegistroEstudianteDto) {
    return this.registroService.registrarEstudiante(dto);
  }

  @Post('empresas')
  @ApiOperation({ summary: 'Registra una empresa; queda pendiente de aprobación' })
  registrarEmpresa(@Body() dto: RegistroEmpresaDto) {
    return this.registroService.registrarEmpresa(dto);
  }
}
