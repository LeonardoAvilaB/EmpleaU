import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  AcademicRecord,
  BusquedaDocumento,
  EstadoUniversidad,
  ValidacionUnificada,
} from './uniconnect.types';

interface RespuestaLogin {
  accessToken: string;
  expiresIn: number;
}

@Injectable()
export class UniConnectClient {
  private readonly logger = new Logger(UniConnectClient.name);
  private readonly baseUrl: string;
  private readonly email: string;
  private readonly password: string;
  private readonly timeoutMs: number;
  private token: string | null = null;
  private tokenExpiraEn = 0;
  private loginEnCurso: Promise<string> | null = null;

  constructor(config: ConfigService) {
    this.baseUrl = config.getOrThrow<string>('UNICONNECT_API_URL').replace(/\/+$/, '');
    this.email = config.getOrThrow<string>('UNICONNECT_EMAIL');
    this.password = config.getOrThrow<string>('UNICONNECT_PASSWORD');
    this.timeoutMs = Number(config.get('UNICONNECT_TIMEOUT_MS') ?? 8000);
  }

  estadoUniversidades(): Promise<EstadoUniversidad[]> {
    return this.obtener<EstadoUniversidad[]>('/universidades').then((datos) => datos ?? []);
  }

  async buscarPorDocumento(documento: string): Promise<BusquedaDocumento> {
    const respuesta = await this.obtener<BusquedaDocumento>(
      `/estudiantes/documento/${encodeURIComponent(documento)}`,
    );
    return respuesta ?? { documento, total: 0, fuentes: [], datos: [] };
  }

  buscarPorCodigo(universidad: string, codigo: string): Promise<AcademicRecord | null> {
    return this.obtener<AcademicRecord>(
      `/estudiantes/${encodeURIComponent(universidad)}/${encodeURIComponent(codigo)}`,
    );
  }

  validarInscripcion(universidad: string, codigo: string): Promise<ValidacionUnificada | null> {
    return this.obtener<ValidacionUnificada>(
      `/estudiantes/${encodeURIComponent(universidad)}/${encodeURIComponent(codigo)}/validacion`,
    );
  }

  private async obtener<T>(ruta: string, reintentar = true): Promise<T | null> {
    const token = await this.obtenerToken();
    const respuesta = await this.enviar(ruta, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });

    if (respuesta.status === 401 && reintentar) {
      this.token = null;
      return this.obtener<T>(ruta, false);
    }
    if (respuesta.status === 404) {
      return null;
    }
    if (respuesta.status === 503) {
      throw new ServiceUnavailableException(
        'UniConnect no pudo consultar a ninguna universidad en este momento',
      );
    }
    if (!respuesta.ok) {
      throw new BadGatewayException(
        `UniConnect respondió ${respuesta.status}: ${await this.mensaje(respuesta)}`,
      );
    }
    return (await respuesta.json()) as T;
  }

  private async obtenerToken(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiraEn - 60_000) {
      return this.token;
    }
    this.loginEnCurso ??= this.iniciarSesion().finally(() => {
      this.loginEnCurso = null;
    });
    return this.loginEnCurso;
  }

  private async iniciarSesion(): Promise<string> {
    const respuesta = await this.enviar('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: this.email, password: this.password }),
    });
    if (respuesta.status === 401) {
      throw new BadGatewayException(
        'UniConnect rechazó las credenciales de sistema de EmpleaU',
      );
    }
    if (!respuesta.ok) {
      throw new BadGatewayException(
        `No se pudo iniciar sesión en UniConnect (${respuesta.status}): ${await this.mensaje(respuesta)}`,
      );
    }
    const datos = (await respuesta.json()) as RespuestaLogin;
    this.token = datos.accessToken;
    this.tokenExpiraEn = Date.now() + datos.expiresIn * 1000;
    this.logger.log('Sesión de sistema iniciada en UniConnect');
    return datos.accessToken;
  }

  private async enviar(ruta: string, init: RequestInit): Promise<Response> {
    try {
      return await fetch(`${this.baseUrl}${ruta}`, {
        ...init,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo conectar con UniConnect. Verifique que el gateway esté en ejecución',
      );
    }
  }

  private async mensaje(respuesta: Response): Promise<string> {
    try {
      const cuerpo = (await respuesta.json()) as { message?: string | string[] };
      return Array.isArray(cuerpo.message) ? cuerpo.message.join('. ') : (cuerpo.message ?? 'sin detalle');
    } catch {
      return 'sin detalle';
    }
  }
}
