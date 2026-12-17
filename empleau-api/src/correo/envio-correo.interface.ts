export const ENVIO_CORREO = Symbol('ENVIO_CORREO');

export interface MensajeCorreo {
  para: string;
  asunto: string;
  texto: string;
}

export interface EnvioCorreo {
  enviar(mensaje: MensajeCorreo): Promise<void>;
}
