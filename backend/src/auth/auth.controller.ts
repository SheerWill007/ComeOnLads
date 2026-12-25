import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { CookieOptions, Response } from 'express';
import { z } from 'zod';
import {
  AuthService,
  readSession,
  SESSION_COOKIE,
  SESSION_MS,
} from './auth.service.js';

const loginSchema = z.object({ password: z.string().min(1).max(200) });

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
  path: '/',
});

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('me')
  me(@Headers('cookie') cookie?: string) {
    return { signedIn: this.auth.isValid(readSession(cookie)) };
  }

  @Post('login')
  @HttpCode(204)
  @UseGuards(ThrottlerGuard)
  login(
    @Body({ schema: loginSchema }) { password }: z.infer<typeof loginSchema>,
    @Res({ passthrough: true }) res: Response,
  ) {
    res.cookie(SESSION_COOKIE, this.auth.signIn(password), {
      ...cookieOptions(),
      maxAge: SESSION_MS,
    });
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE, cookieOptions());
  }
}
