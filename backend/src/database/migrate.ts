import { readConfig } from '../config';
import { openSqliteDatabase } from './sqlite';

const config = readConfig();
const connection = openSqliteDatabase(config.databasePath);
connection.close();
console.log(`База данных подготовлена: ${config.databasePath}`);
