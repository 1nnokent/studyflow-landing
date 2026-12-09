import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Database, SqlStatement, SqlValue } from './types';

export function openSqliteDatabase(filename: string) {
  if (filename !== ':memory:') mkdirSync(dirname(resolve(filename)), { recursive: true });
  const connection = new DatabaseSync(filename);
  connection.exec(
    'PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;',
  );
  connection.exec(readFileSync(resolve('backend/migrations/0001_initial.sql'), 'utf8'));

  const database: Database = {
    async get<T>(sql: string, params: SqlValue[] = []) {
      return (connection.prepare(sql).get(...params) as T | undefined) ?? null;
    },
    async all<T>(sql: string, params: SqlValue[] = []) {
      return connection.prepare(sql).all(...params) as T[];
    },
    async run(sql: string, params: SqlValue[] = []) {
      connection.prepare(sql).run(...params);
    },
    async batch(statements: SqlStatement[]) {
      connection.exec('BEGIN IMMEDIATE');
      try {
        for (const { sql, params = [] } of statements) connection.prepare(sql).run(...params);
        connection.exec('COMMIT');
      } catch (error) {
        connection.exec('ROLLBACK');
        throw error;
      }
    },
  };

  return { database, close: () => connection.close() };
}
