import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import type { z } from 'zod';
import { OwnerGuard } from '../auth/owner.guard.js';
import { Id } from '../common/id.pipe.js';
import { labelSchema, orderSchema, type LabelInput } from './label.schema.js';
import { LabelsService } from './labels.service.js';

@Controller('labels')
export class LabelsController {
  constructor(private readonly labels: LabelsService) {}

  @Get()
  browse() {
    return this.labels.browse();
  }

  @Get('tags/:slug')
  tag(@Param('slug') slug: string) {
    return this.labels.tag(slug);
  }
}

/** `kind` is types, categories, product-categories or tags. */
@Controller('admin/labels')
@UseGuards(OwnerGuard)
export class ManageLabelsController {
  constructor(private readonly labels: LabelsService) {}

  @Get()
  list() {
    return this.labels.manage();
  }

  @Post(':kind')
  create(
    @Param('kind') kind: string,
    @Body({ schema: labelSchema }) input: LabelInput,
  ) {
    return this.labels.save(kind, input);
  }

  @Put(':kind/order')
  @HttpCode(204)
  order(
    @Param('kind') kind: string,
    @Body({ schema: orderSchema }) { ids }: z.infer<typeof orderSchema>,
  ) {
    return this.labels.order(kind, ids);
  }

  @Put(':kind/:id')
  update(
    @Param('kind') kind: string,
    @Id() id: number,
    @Body({ schema: labelSchema }) input: LabelInput,
  ) {
    return this.labels.save(kind, input, id);
  }

  @Delete(':kind/:id')
  @HttpCode(204)
  remove(@Param('kind') kind: string, @Id() id: number) {
    return this.labels.remove(kind, id);
  }
}
