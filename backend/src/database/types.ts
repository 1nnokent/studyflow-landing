export type SqlValue = string | number | null;
export interface SqlStatement {
  sql: string;
  params?: SqlValue[];
}

export interface Database {
  get<T>(sql: string, params?: SqlValue[]): Promise<T | null>;
  all<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
  run(sql: string, params?: SqlValue[]): Promise<void>;
  batch(statements: SqlStatement[]): Promise<void>;
}
