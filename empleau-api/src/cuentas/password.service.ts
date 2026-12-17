import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

@Injectable()
export class PasswordService {
  private readonly longitudClave = 64;

  async hash(password: string): Promise<string> {
    const salt = randomBytes(16);
    const derivada = await this.derivar(password, salt, this.longitudClave);
    return `scrypt$${salt.toString('hex')}$${derivada.toString('hex')}`;
  }

  async verificar(password: string, almacenado: string): Promise<boolean> {
    const [algoritmo, saltHex, hashHex] = almacenado.split('$');
    if (algoritmo !== 'scrypt' || !saltHex || !hashHex) {
      return false;
    }

    const esperado = Buffer.from(hashHex, 'hex');
    const calculado = await this.derivar(
      password,
      Buffer.from(saltHex, 'hex'),
      esperado.length,
    );
    return timingSafeEqual(calculado, esperado);
  }

  private derivar(password: string, salt: Buffer, longitud: number): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      scrypt(password, salt, longitud, (error, clave) =>
        error ? reject(error) : resolve(clave),
      );
    });
  }
}
