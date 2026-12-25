import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function loadEnv() {
  const file = join(import.meta.dirname, '../.env');
  if (existsSync(file)) process.loadEnvFile(file);
}
