import { Param, ParseIntPipe } from '@nestjs/common';

/** The number in an address such as /articles/12. */
export const Id = () => Param('id', ParseIntPipe);
