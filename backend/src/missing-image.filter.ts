import { BadRequestException, Catch, type ArgumentsHost } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';

const FOREIGN_KEY_VIOLATION = '23503';

/** Saving with a photo that doesn't exist is a bad request, not a crash. */
@Catch()
export class MissingImageFilter extends BaseExceptionFilter {
  override catch(error: unknown, host: ArgumentsHost) {
    const missing =
      (error as { code?: string } | null)?.code === FOREIGN_KEY_VIOLATION;
    super.catch(
      missing
        ? new BadRequestException('That photo is gone. Add it again')
        : error,
      host,
    );
  }
}
