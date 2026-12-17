import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { seedData } from './seed-data.js';

// Tiny data layer: Supabase in real use, in-memory for local development and tests.
function supabaseDb() {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not set');
  const client = createClient(url, key, { auth: { persistSession: false } });
  const where = (query, filters) => Object.entries(filters).reduce((q, [col, val]) => q.eq(col, val), query);
  const run = async (query) => {
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data;
  };
  return {
    list: (table, filters = {}) => run(where(client.from(table).select('*'), filters)),
    insert: async (table, row) => (await run(client.from(table).insert(row).select()))[0],
    upsert: async (table, row, keys) =>
      (await run(client.from(table).upsert(row, { onConflict: keys.join(',') }).select()))[0],
    update: (table, filters, patch) => run(where(client.from(table).update(patch), filters).select()),
    remove: (table, filters) => run(where(client.from(table).delete(), filters).select()),
  };
}

function memoryDb() {
  const stamp = () => new Date().toISOString();
  const tables = Object.fromEntries(
    Object.entries(seedData()).map(([name, rows]) => [
      name,
      rows.map((r) => ({ id: randomUUID(), created_at: stamp(), updated_at: stamp(), ...r })),
    ]),
  );
  const match = (filters) => (row) => Object.entries(filters).every(([k, v]) => row[k] === v);
  const insert = async (table, row) => {
    const saved = { id: randomUUID(), created_at: stamp(), updated_at: stamp(), ...row };
    tables[table].push(saved);
    return { ...saved };
  };
  return {
    list: async (table, filters = {}) => tables[table].filter(match(filters)).map((r) => ({ ...r })),
    insert,
    upsert: async (table, row, keys) => {
      const found = tables[table].find(match(Object.fromEntries(keys.map((k) => [k, row[k]]))));
      return found ? { ...Object.assign(found, row) } : insert(table, row);
    },
    update: async (table, filters, patch) =>
      tables[table].filter(match(filters)).map((r) => ({ ...Object.assign(r, patch) })),
    remove: async (table, filters) => {
      const gone = tables[table].filter(match(filters));
      tables[table] = tables[table].filter((r) => !gone.includes(r));
      return gone;
    },
  };
}

export function getDb() {
  globalThis.__db ??= process.env.DEMO_MEMORY_DB === '1' ? memoryDb() : supabaseDb();
  return globalThis.__db;
}
