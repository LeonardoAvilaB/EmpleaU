import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { UsuarioActual } from '../common/decorators/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { ActualizarExperienciaDto, CrearExperienciaDto } from './dto/experiencia.dto';
import { HabilidadesDto, IdiomasDto } from './dto/habilidades.dto';
import { ActualizarProyectoDto, CrearProyectoDto } from './dto/proyecto.dto';
import { EstudiantesService } from './estudiantes.service';

@ApiTags('estudiantes')
@Roles('ESTUDIANTE')
@Controller('estudiantes/me')
export class EstudiantesController {
  constructor(private readonly estudiantesService: EstudiantesService) {}

  @Get()
  @ApiOperation({ summary: 'Perfil académico verificado y perfil profesional' })
  perfil(@UsuarioActual() usuario: UsuarioAutenticado) {
    return this.estudiantesService.verPerfil(usuario.sub);
  }

  @Post('sincronizar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Vuelve a verificar los datos académicos con UniConnect' })
  sincronizar(@UsuarioActual() usuario: UsuarioAutenticado) {
    return this.estudiantesService.sincronizar(usuario.sub);
  }

  @Patch()
  @ApiOperation({ summary: 'Actualiza titular, resumen, contacto, visibilidad y enlaces' })
  actualizar(@UsuarioActual() usuario: UsuarioAutenticado, @Body() dto: ActualizarPerfilDto) {
    return this.estudiantesService.actualizarPerfil(usuario.sub, dto);
  }

  @Put('habilidades')
  @ApiOperation({ summary: 'Reemplaza la lista de habilidades' })
  habilidades(@UsuarioActual() usuario: UsuarioAutenticado, @Body() dto: HabilidadesDto) {
    return this.estudiantesService.reemplazarHabilidades(usuario.sub, dto);
  }

  @Put('idiomas')
  @ApiOperation({ summary: 'Reemplaza la lista de idiomas' })
  idiomas(@UsuarioActual() usuario: UsuarioAutenticado, @Body() dto: IdiomasDto) {
    return this.estudiantesService.reemplazarIdiomas(usuario.sub, dto);
  }

  @Post('experiencias')
  @ApiOperation({ summary: 'Agrega una experiencia' })
  crearExperiencia(@UsuarioActual() usuario: UsuarioAutenticado, @Body() dto: CrearExperienciaDto) {
    return this.estudiantesService.crearExperiencia(usuario.sub, dto);
  }

  @Patch('experiencias/:id')
  @ApiOperation({ summary: 'Modifica una experiencia' })
  actualizarExperiencia(
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ActualizarExperienciaDto,
  ) {
    return this.estudiantesService.actualizarExperiencia(usuario.sub, id, dto);
  }

  @Delete('experiencias/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Elimina una experiencia' })
  eliminarExperiencia(@UsuarioActual() usuario: UsuarioAutenticado, @Param('id', ParseUUIDPipe) id: string) {
    return this.estudiantesService.eliminarExperiencia(usuario.sub, id);
  }

  @Post('proyectos')
  @ApiOperation({ summary: 'Agrega un proyecto al portafolio' })
  crearProyecto(@UsuarioActual() usuario: UsuarioAutenticado, @Body() dto: CrearProyectoDto) {
    return this.estudiantesService.crearProyecto(usuario.sub, dto);
  }

  @Patch('proyectos/:id')
  @ApiOperation({ summary: 'Modifica un proyecto del portafolio' })
  actualizarProyecto(
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ActualizarProyectoDto,
  ) {
    return this.estudiantesService.actualizarProyecto(usuario.sub, id, dto);
  }

  @Delete('proyectos/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Elimina un proyecto del portafolio' })
  eliminarProyecto(@UsuarioActual() usuario: UsuarioAutenticado, @Param('id', ParseUUIDPipe) id: string) {
    return this.estudiantesService.eliminarProyecto(usuario.sub, id);
  }
}
