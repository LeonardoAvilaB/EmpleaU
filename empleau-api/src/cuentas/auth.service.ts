import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { CuentasService } from './cuentas.service';
import { LoginDto } from './dto/login.dto';
import { CuentaEntity } from './entities/cuenta.entity';
import { PasswordService } from './password.service';

@Injectable()
export class AuthService {
  private readonly expiresIn: number;

  constructor(
    private readonly cuentasService: CuentasService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    config: ConfigService,
  ) {
    this.expiresIn = Number(config.get('JWT_EXPIRES_IN') ?? 7200);
  }

  async login(dto: LoginDto) {
    const cuenta = await this.cuentasService.buscarConPassword(dto.email);
    if (!cuenta) {
      await this.passwordService.hash(dto.password);
      throw new UnauthorizedException('Credenciales inválidas');
    }
    if (!(await this.passwordService.verificar(dto.password, cuenta.passwordHash))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    if (!cuenta.activo) {
      throw new UnauthorizedException('La cuenta está desactivada');
    }
    await this.cuentasService.registrarAcceso(cuenta.id);
    return this.emitirToken(cuenta);
  }

  async emitirToken(cuenta: CuentaEntity) {
    const payload: UsuarioAutenticado = { sub: cuenta.id, email: cuenta.email, rol: cuenta.rol };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      expiresIn: this.expiresIn,
      cuenta: { id: cuenta.id, nombre: cuenta.nombre, email: cuenta.email, rol: cuenta.rol },
    };
  }

  perfil(usuario: UsuarioAutenticado) {
    return this.cuentasService.buscarPorId(usuario.sub);
  }
}
