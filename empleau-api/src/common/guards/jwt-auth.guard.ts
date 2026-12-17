import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import type { UsuarioAutenticado } from '../interfaces/usuario-autenticado.interface';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

type RequestAutenticada = {
  headers: Record<string, string | string[] | undefined>;
  user?: UsuarioAutenticado;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const esPublica = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (esPublica) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestAutenticada>();
    const token = this.extraerToken(request);
    if (!token) {
      throw new UnauthorizedException('Token de acceso ausente');
    }

    try {
      const payload = await this.jwtService.verifyAsync<UsuarioAutenticado>(token);
      request.user = { sub: payload.sub, email: payload.email, rol: payload.rol };
    } catch (error) {
      throw new UnauthorizedException(
        error instanceof TokenExpiredError
          ? 'El token de acceso expiró'
          : 'Token de acceso inválido',
      );
    }

    return true;
  }

  private extraerToken(request: RequestAutenticada): string | null {
    const header = request.headers.authorization;
    if (typeof header !== 'string') {
      return null;
    }
    const [tipo, token] = header.split(' ');
    return tipo === 'Bearer' && token ? token : null;
  }
}
