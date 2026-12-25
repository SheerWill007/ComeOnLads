import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService, readSession } from './auth.service.js';

@Injectable()
export class OwnerGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext) {
    const { headers } = context.switchToHttp().getRequest<Request>();
    if (!this.auth.isValid(readSession(headers.cookie))) {
      throw new UnauthorizedException('Sign in first');
    }
    return true;
  }
}
