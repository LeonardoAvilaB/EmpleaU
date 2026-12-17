import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CuentasModule } from '../cuentas/cuentas.module';
import { EmpresasModule } from '../empresas/empresas.module';
import { EstudiantesModule } from '../estudiantes/estudiantes.module';
import { VerificacionRegistroEntity } from './entities/verificacion-registro.entity';
import { RegistroController } from './registro.controller';
import { RegistroService } from './registro.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([VerificacionRegistroEntity]),
    CuentasModule,
    EstudiantesModule,
    EmpresasModule,
  ],
  controllers: [RegistroController],
  providers: [RegistroService],
})
export class RegistroModule {}
