import type { D1Database } from '@cloudflare/workers-types';
import type { Database, SqlStatement, SqlValue } from './types';

export function createD1Database(binding: D1Database): Database {
  return {
    get<T>(sql: string, params: SqlValue[] = []) {
      return binding
        .prepare(sql)
        .bind(...params)
        .first<T>();
    },
    async all<T>(sql: string, params: SqlValue[] = []) {
      const result = await binding
        .prepare(sql)
        .bind(...params)
        .all<T>();
      return result.results;
    },
    async run(sql: string, params: SqlValue[] = []) {
      await binding
        .prepare(sql)
        .bind(...params)
        .run();
    },
    async batch(statements: SqlStatement[]) {
      await binding.batch(
        statements.map(({ sql, params = [] }) => binding.prepare(sql).bind(...params)),
      );
    },
  };
}
