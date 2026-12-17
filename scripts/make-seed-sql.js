import { writeFileSync } from 'node:fs';
import { seedData } from '../server-lib/seed-data.js';

const quote = (v) => (v === null ? 'null' : typeof v === 'number' ? v : `'${String(v).replaceAll("'", "''")}'`);
const sql = Object.entries(seedData())
  .map(([table, rows]) => {
    const cols = Object.keys(rows[0]);
    const values = rows.map((r) => `  (${cols.map((c) => quote(r[c])).join(', ')})`).join(',\n');
    return `insert into ${table} (${cols.join(', ')}) values\n${values};\n`;
  })
  .join('\n');
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql);
console.log('Wrote supabase/seed.sql');
