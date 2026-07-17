import mysql from 'mysql2/promise';
import { query as mockQuery, getDbPool as getMockPool } from '@/lib/db.mock';

let pool: mysql.Pool;
let useMock = false;

// Auto-detect: use mock if no MySQL env vars are set
function isMockMode(): boolean {
  if (useMock) return true;
  const hasMysqlConfig = process.env.MYSQL_HOST || process.env.MYSQL_DATABASE;
  if (!hasMysqlConfig) {
    console.log('[DB] No MySQL config found — using in-memory mock database for local dev');
    useMock = true;
  }
  return useMock;
}

export function getDbPool(): mysql.Pool | ReturnType<typeof getMockPool> {
  if (isMockMode()) {
    return getMockPool();
  }

  if (!pool) {
    const host = process.env.MYSQL_HOST || 'localhost';
    const port = parseInt(process.env.MYSQL_PORT || '3306', 10);
    const user = process.env.MYSQL_USER || 'root';
    const password = process.env.MYSQL_PASSWORD || '';
    const database = process.env.MYSQL_DATABASE || 'icshsm2026';

    pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    });
  }
  return pool;
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  if (isMockMode()) {
    return mockQuery<T>(sql, params);
  }

  const dbPool = getDbPool() as mysql.Pool;
  const [results] = await dbPool.execute(sql, params);
  return results as T;
}
