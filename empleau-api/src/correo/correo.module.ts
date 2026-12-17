import { Global, Module } from '@nestjs/common';
import { CorreoConsolaService } from './correo-consola.service';
import { ENVIO_CORREO } from './envio-correo.interface';

@Global()
@Module({
  providers: [{ provide: ENVIO_CORREO, useClass: CorreoConsolaService }],
  exports: [ENVIO_CORREO],
})
export class CorreoModule {}
