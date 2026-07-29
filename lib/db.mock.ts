// In-memory mock database for local development without MySQL
// Provides the same interface as mysql2/promise's pool.execute()

type Row = Record<string, any>;

const tables: Map<string, Row[]> = new Map();

// Pre-populate with default conference settings so the UI renders properly
tables.set("conference_settings", [
  {
    id: "default-1",
    key_name: "event_title",
    value: JSON.stringify("ICSHSM 2026"),
    updated_at: new Date().toISOString()
  },
  {
    id: "default-2",
    key_name: "conference_year",
    value: JSON.stringify("2026"),
    updated_at: new Date().toISOString()
  },
  {
    id: "default-3",
    key_name: "bank_details",
    value: JSON.stringify({
      bankName: "Zenith Bank",
      accountName: "Lincoln R&D Business LTD",
      accountNumber: "1311031521",
      swiftCode: "N/A"
    }),
    updated_at: new Date().toISOString()
  },
  {
    id: "default-4",
    key_name: "registration_prices",
    value: JSON.stringify({
      delegateLocal: "45,000",
      delegateInt: "100",
      scholarLocal: "45,000",
      scholarInt: "100",
      studentLocal: "45,000",
      studentInt: "100"
    }),
    updated_at: new Date().toISOString()
  }
]);

function parseSql(sql: string): { table: string; type: "SELECT" | "INSERT" | "UPDATE" | "DELETE" } {
  const trimmed = sql.trim().toUpperCase();
  if (trimmed.startsWith("SELECT")) {
    const match = sql.match(/FROM\s+(\w+)/i);
    return { type: "SELECT", table: match?.[1] || "" };
  }
  if (trimmed.startsWith("INSERT")) {
    const match = sql.match(/INTO\s+(\w+)/i);
    return { type: "INSERT", table: match?.[1] || "" };
  }
  if (trimmed.startsWith("UPDATE")) {
    const match = sql.match(/UPDATE\s+(\w+)/i);
    return { type: "UPDATE", table: match?.[1] || "" };
  }
  if (trimmed.startsWith("DELETE")) {
    const match = sql.match(/FROM\s+(\w+)/i);
    return { type: "DELETE", table: match?.[1] || "" };
  }
  return { type: "SELECT", table: "" };
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  const { table, type } = parseSql(sql);

  if (!tables.has(table)) {
    tables.set(table, []);
  }

  if (type === "SELECT") {
    // Handle COUNT queries
    if (sql.toUpperCase().includes("COUNT(*)")) {
      const rows = tables.get(table) || [];
      if (sql.toUpperCase().includes("WHERE")) {
        // Simple WHERE filtering
        if (sql.includes("event_type = 'RateLimitAttempt'") || sql.includes("event_type = 'IrregularityDetected'")) {
          return [{ count: 0 }] as T;
        }
        if (sql.includes("status = 'Paid'")) {
          const paid = rows.filter((r: Row) => r.status === "Paid");
          return [{ count: paid.length }] as T;
        }
        if (sql.includes("is_published = TRUE") || sql.includes("is_published = true")) {
          return [{ count: rows.length }] as T;
        }
        // Email check
        if (sql.includes("email = ?")) {
          const email = params?.[0];
          const match = rows.filter((r: Row) => r.email === email);
          return [{ count: match.length }] as T;
        }
        // Status check on registrations
        const statusMatch = sql.match(/status\s*=\s*['"](\w+)['"]/i);
        if (statusMatch && params) {
          const filtered = rows.filter((r: Row) => r.status === statusMatch[1]);
          return [{ count: filtered.length }] as T;
        }
      }
      return [{ count: rows.length }] as T;
    }

    // Handle SELECT * queries
    const rows = tables.get(table) || [];

    // Check for email-based filtering (used by newsletter/existing checks)
    if (params && params.length > 0 && sql.includes("email = ?") && sql.includes("WHERE")) {
      const email = params[0];
      return rows.filter((r: Row) => r.email === email) as T;
    }

    // Check for id-based filtering
    if (params && params.length > 0 && sql.includes("id = ?")) {
      const id = params[0];
      return rows.filter((r: Row) => r.id === id) as T;
    }

    // "ON DUPLICATE KEY UPDATE" - handle as SELECT check first
    if (sql.toUpperCase().includes("ON DUPLICATE KEY UPDATE")) {
      // This was an upsert - check if key exists
      if (params && params.length >= 3) {
        // For conference_settings: key_name is unique
        if (table === "conference_settings" && sql.includes("key_name")) {
          const keyName = params[1];
          const existing = rows.findIndex((r: Row) => r.key_name === keyName);
          if (existing >= 0) {
            rows[existing] = { ...rows[existing], value: params[2], updated_at: new Date().toISOString() };
          } else {
            rows.push({
              id: params[0],
              key_name: params[1],
              value: params[2],
              updated_at: new Date().toISOString()
            });
          }
          return [] as T;
        }
        // For homepage_content: section_name is unique
        if (table === "homepage_content" && sql.includes("section_name")) {
          const sectionName = params[1];
          const existing = rows.findIndex((r: Row) => r.section_name === sectionName);
          if (existing >= 0) {
            rows[existing] = { ...rows[existing], content: params[2] };
          } else {
            rows.push({
              id: params[0],
              section_name: params[1],
              content: params[2],
              is_published: true
            });
          }
          return [] as T;
        }
      }
      return [] as T;
    }

    // Order by
    if (sql.toUpperCase().includes("ORDER BY")) {
      const sorted = [...rows];
      if (sql.includes("created_at DESC")) {
        sorted.sort((a: Row, b: Row) => (b.created_at || "").localeCompare(a.created_at || ""));
      }
      if (sql.includes("display_order ASC")) {
        sorted.sort((a: Row, b: Row) => (a.display_order || 0) - (b.display_order || 0));
      }
      // LIMIT
      const limitMatch = sql.match(/LIMIT\s+(\d+)/i);
      if (limitMatch) {
        return sorted.slice(0, parseInt(limitMatch[1])) as T;
      }
      return sorted as T;
    }

    return rows as T;
  }

  if (type === "INSERT") {
    if (sql.toUpperCase().includes("ON DUPLICATE KEY UPDATE")) {
      return [] as T;
    }

    const row: Row = {};
    // Parse column names from first (...)
    const colMatch = sql.match(/\(([^)]+)\)/);
    // Parse VALUES clause: the second (...) in the SQL
    const allParens = [...sql.matchAll(/\(([^)]+)\)/g)];
    const valuesMatch = allParens.length >= 2 ? allParens[1] : null;

    if (colMatch && valuesMatch && params && params.length > 0) {
      const cols = colMatch[1].split(",").map((c: string) => c.trim());
      // Split VALUES by comma, but respect quotes
      const valsRaw = valuesMatch[1];
      const vals: string[] = [];
      let depth = 0;
      let current = "";
      for (const ch of valsRaw) {
        if (ch === "'" || ch === '"') depth = depth === 0 ? 1 : 0;
        if (ch === "," && depth === 0) {
          vals.push(current.trim());
          current = "";
        } else {
          current += ch;
        }
      }
      if (current.trim()) vals.push(current.trim());

      // Map params only to ? placeholders, use literals for the rest
      let paramIdx = 0;
      cols.forEach((col: string, i: number) => {
        const val = vals[i] ? vals[i].trim() : "";
        if (val === "?") {
          row[col] = params[paramIdx] !== undefined ? params[paramIdx] : null;
          paramIdx++;
        } else {
          // Strip surrounding quotes and use as-is
          const cleaned = val.replace(/^['"]|['"]$/g, "");
          row[col] = cleaned;
        }
      });
    }
    if (!row.created_at) row.created_at = new Date().toISOString();
    if (!row.id) row.id = "mock-" + Math.random().toString(36).slice(2, 10);
    tables.get(table)!.push(row);
    return [] as T;
  }

  if (type === "UPDATE") {
    if (params) {
      const rows = tables.get(table) || [];
      // Find by id (last param is typically the id in WHERE id = ?)
      const id = params[params.length - 1];
      const idx = rows.findIndex((r: Row) => r.id === id);
      if (idx >= 0) {
        // Parse SET clause
        const setMatch = sql.match(/SET\s+(.+?)(?:\s+WHERE|$)/i);
        if (setMatch) {
          const setClauses = setMatch[1].split(",").map(s => s.trim());
          setClauses.forEach((clause, i) => {
            const [col] = clause.split("=").map(s => s.trim());
            rows[idx][col] = params[i];
          });
        }
      }
    }
    return [] as T;
  }

  if (type === "DELETE") {
    if (params && params.length > 0) {
      const rows = tables.get(table) || [];
      const id = params[0];
      const idx = rows.findIndex((r: Row) => r.id === id);
      if (idx >= 0) rows.splice(idx, 1);
    }
    return [] as T;
  }

  return [] as T;
}

// Mock pool for direct usage
export function getDbPool() {
  return {
    execute: async (sql: string, params?: any[]) => {
      const result = await query(sql, params);
      return [result];
    }
  };
}

export default { query, getDbPool };
