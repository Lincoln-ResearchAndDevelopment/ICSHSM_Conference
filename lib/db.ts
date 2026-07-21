import mysql from 'mysql2/promise';
import { query as mockQuery, getDbPool as getMockPool } from '@/lib/db.mock';

let pool: mysql.Pool | null = null;
let useMock = false;

function shouldUseMock(): boolean {
  if (useMock) return true;
  const hasMysqlConfig = !!(process.env.MYSQL_HOST || process.env.MYSQL_DATABASE);
  if (!hasMysqlConfig) {
    console.log('[DB] No MySQL config found — using in-memory mock database');
    useMock = true;
  }
  return useMock;
}

export function getDbPool(): mysql.Pool | ReturnType<typeof getMockPool> {
  if (shouldUseMock()) return getMockPool();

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
      keepAliveInitialDelay: 0,
      connectTimeout: 5000, // fail fast — don't hang on bad connection
    });
  }
  return pool;
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  if (shouldUseMock()) return mockQuery<T>(sql, params);

  try {
    const dbPool = getDbPool() as mysql.Pool;
    const [results] = await dbPool.execute(sql, params);
    return results as T;
  } catch (err: any) {
    // Auto-fallback: if MySQL is unreachable, switch to mock so the app
    // doesn't crash. Logs once so the admin knows to fix MySQL.
    if (!useMock) {
      console.error(
        `[DB] MySQL query failed: ${err.message || err}. ` +
        `Switching to in-memory mock database for the rest of this process. ` +
        `Check MYSQL_HOST/MYSQL_DATABASE env vars and that the MySQL server is running.`
      );
      useMock = true;
      return mockQuery<T>(sql, params);
    }
    throw err; // already in mock mode — propagate the real error
  }
}
