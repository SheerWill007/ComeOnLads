/** Anything that can run a query: the database itself, or one transaction. */
export interface Queries {
  query<Row>(sql: string, params?: unknown[]): Promise<Row[]>;
  /** Several statements at once, without parameters. */
  exec(sql: string): Promise<void>;
}

export abstract class Database implements Queries {
  abstract query<Row>(sql: string, params?: unknown[]): Promise<Row[]>;
  abstract exec(sql: string): Promise<void>;
  /** All of it is saved, or none of it is. */
  abstract transaction<T>(work: (tx: Queries) => Promise<T>): Promise<T>;
  abstract close(): Promise<void>;
}
