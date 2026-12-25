import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { OwnerGuard } from '../auth/owner.guard.js';
import { Id } from '../common/id.pipe.js';
import { productSchema, type ProductInput } from './product.schema.js';
import { ProductsService } from './products.service.js';

const listSchema = z.object({ category: z.string().max(120).optional() });

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(
    @Query({ schema: listSchema }) { category }: z.infer<typeof listSchema>,
  ) {
    return this.products.list(category);
  }

  @Get(':slug')
  read(@Param('slug') slug: string) {
    return this.products.read(slug);
  }
}

@Controller('admin/products')
@UseGuards(OwnerGuard)
export class ManageProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list() {
    return this.products.listAll();
  }

  @Get(':id')
  edit(@Id() id: number) {
    return this.products.edit(id);
  }

  @Post()
  create(@Body({ schema: productSchema }) input: ProductInput) {
    return this.products.save(input);
  }

  @Put(':id')
  update(
    @Id() id: number,
    @Body({ schema: productSchema }) input: ProductInput,
  ) {
    return this.products.save(input, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Id() id: number) {
    return this.products.remove(id);
  }
}
