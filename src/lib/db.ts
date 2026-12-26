import "server-only";
import { Pool, type QueryResultRow } from "pg";

const globalPool = globalThis as unknown as { nxPool?: Pool };
export async function q<T extends QueryResultRow = Record<string, string>>(sql: string, params: unknown[] = []): Promise<T[]> {
  globalPool.nxPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  return (await globalPool.nxPool.query<T>(sql, params)).rows;
}
