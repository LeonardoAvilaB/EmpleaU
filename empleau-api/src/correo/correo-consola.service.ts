import { Injectable, Logger } from '@nestjs/common';
import type { EnvioCorreo, MensajeCorreo } from './envio-correo.interface';

@Injectable()
export class CorreoConsolaService implements EnvioCorreo {
  private readonly logger = new Logger('CorreoSimulado');

  enviar(mensaje: MensajeCorreo): Promise<void> {
    this.logger.log(`Para: ${mensaje.para} | Asunto: ${mensaje.asunto} | ${mensaje.texto}`);
    return Promise.resolve();
  }
}
