import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { UniConnectClient } from './uniconnect.client';

@ApiTags('uniconnect')
@Controller('uniconnect')
export class UniConnectController {
  constructor(private readonly uniconnect: UniConnectClient) {}

  @Get('estado')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Verifica la conexión de EmpleaU con UniConnect' })
  async estado() {
    const universidades = await this.uniconnect.estadoUniversidades();
    return { conectado: true, universidades };
  }
}
