import fs from 'node:fs';
import { pool } from './pool.js';
const arg = process.argv[2];
if (!arg) { console.error('Usage: node db/run.js <file.sql | SQL>'); process.exit(1); }
const sql = arg.endsWith('.sql') ? fs.readFileSync(arg, 'utf8') : arg;
try { const result = await pool.query(sql); if (result.rows?.length) console.table(result.rows); else console.log('OK'); }
catch (error) { console.error('SQL error:', error.message); process.exitCode = 1; }
finally { await pool.end(); }
