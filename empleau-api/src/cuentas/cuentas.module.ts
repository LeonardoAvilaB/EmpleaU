import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CuentasService } from './cuentas.service';
import { CuentaEntity } from './entities/cuenta.entity';
import { PasswordService } from './password.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([CuentaEntity]),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: Number(config.get('JWT_EXPIRES_IN') ?? 7200) },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [PasswordService, CuentasService, AuthService],
  exports: [PasswordService, CuentasService, AuthService],
})
export class CuentasModule {}
