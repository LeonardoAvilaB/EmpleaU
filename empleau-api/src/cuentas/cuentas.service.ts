import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Rol } from '../common/interfaces/usuario-autenticado.interface';
import { CuentaEntity } from './entities/cuenta.entity';
import { PasswordService } from './password.service';

export interface NuevaCuenta {
  email: string;
  password: string;
  nombre: string;
  rol: Rol;
}

@Injectable()
export class CuentasService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CuentasService.name);

  constructor(
    @InjectRepository(CuentaEntity)
    private readonly cuentas: Repository<CuentaEntity>,
    private readonly passwordService: PasswordService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    const email = this.config.get<string>('ADMIN_EMAIL');
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) {
      this.logger.warn('ADMIN_EMAIL o ADMIN_PASSWORD no definidos: no se creó el administrador');
      return;
    }
    if (await this.cuentas.exists({ where: { rol: 'ADMIN' } })) {
      return;
    }
    await this.crear({
      email,
      password,
      nombre: this.config.get<string>('ADMIN_NOMBRE') ?? 'Administrador EmpleaU',
      rol: 'ADMIN',
    });
    this.logger.log(`Administrador inicial creado: ${email}`);
  }

  async crear(datos: NuevaCuenta): Promise<CuentaEntity> {
    const guardada = await this.cuentas.save(await this.preparar(datos));
    return this.buscarPorId(guardada.id);
  }

  async preparar(datos: NuevaCuenta): Promise<CuentaEntity> {
    const email = datos.email.trim().toLowerCase();
    if (await this.cuentas.exists({ where: { email } })) {
      throw new ConflictException(`Ya existe una cuenta con el correo ${email}`);
    }
    return this.cuentas.create({
      email,
      nombre: datos.nombre.trim(),
      rol: datos.rol,
      passwordHash: await this.passwordService.hash(datos.password),
      activo: true,
      ultimoAcceso: null,
    });
  }

  async existeEmail(email: string): Promise<boolean> {
    return this.cuentas.exists({ where: { email: email.trim().toLowerCase() } });
  }

  async buscarPorId(id: string): Promise<CuentaEntity> {
    const cuenta = await this.cuentas.findOne({ where: { id } });
    if (!cuenta) {
      throw new NotFoundException('La cuenta no existe');
    }
    return cuenta;
  }

  buscarConPassword(email: string): Promise<CuentaEntity | null> {
    return this.cuentas
      .createQueryBuilder('cuenta')
      .addSelect('cuenta.passwordHash')
      .where('cuenta.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async registrarAcceso(id: string): Promise<void> {
    await this.cuentas.update(id, { ultimoAcceso: new Date() });
  }

  async cambiarEstado(id: string, activo: boolean): Promise<CuentaEntity> {
    await this.buscarPorId(id);
    await this.cuentas.update(id, { activo });
    return this.buscarPorId(id);
  }
}
