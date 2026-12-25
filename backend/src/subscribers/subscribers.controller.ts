import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { OwnerGuard } from '../auth/owner.guard.js';
import { Id } from '../common/id.pipe.js';
import { SubscribersService } from './subscribers.service.js';

const subscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email("That doesn't look like an email address")),
  /** Hidden on the page, so only a bot fills it in. */
  website: z.string().max(500).default(''),
});

@Controller()
export class SubscribersController {
  constructor(private readonly subscribers: SubscribersService) {}

  @Post('subscribers')
  @HttpCode(204)
  async add(
    @Body({ schema: subscribeSchema })
    { email, website }: z.infer<typeof subscribeSchema>,
  ) {
    if (!website) await this.subscribers.add(email);
  }

  @Get('admin/subscribers')
  @UseGuards(OwnerGuard)
  list() {
    return this.subscribers.list();
  }

  @Delete('admin/subscribers/:id')
  @HttpCode(204)
  @UseGuards(OwnerGuard)
  remove(@Id() id: number) {
    return this.subscribers.remove(id);
  }
}
