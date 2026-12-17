import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExperienciaEntity } from './entities/experiencia.entity';
import { PerfilEstudianteEntity } from './entities/perfil-estudiante.entity';
import { ProyectoEntity } from './entities/proyecto.entity';
import { RegistroAcademicoEntity } from './entities/registro-academico.entity';
import { EstudiantesController } from './estudiantes.controller';
import { EstudiantesService } from './estudiantes.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PerfilEstudianteEntity,
      RegistroAcademicoEntity,
      ExperienciaEntity,
      ProyectoEntity,
    ]),
  ],
  controllers: [EstudiantesController],
  providers: [EstudiantesService],
  exports: [EstudiantesService],
})
export class EstudiantesModule {}
