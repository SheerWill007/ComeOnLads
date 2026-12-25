import {
  BadRequestException,
  Catch,
  ConflictException,
  type ArgumentsHost,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';

const FOREIGN_KEY_VIOLATION = '23503';
const UNIQUE_VIOLATION = '23505';

/** Pointing at something that doesn't exist is a bad request, not a crash. */
@Catch()
export class DatabaseErrorFilter extends BaseExceptionFilter {
  override catch(error: unknown, host: ArgumentsHost) {
    super.catch(explain(error), host);
  }
}

function explain(error: unknown) {
  const { code, constraint = '' } = (error ?? {}) as {
    code?: string;
    constraint?: string;
  };
  if (code === UNIQUE_VIOLATION) {
    return new ConflictException('Something else already uses that. Try again');
  }
  if (code !== FOREIGN_KEY_VIOLATION) return error;
  return new BadRequestException(
    constraint.includes('image')
      ? 'That photo is gone. Add it again'
      : 'This uses something that has been deleted. Reload the page and try again',
  );
}
