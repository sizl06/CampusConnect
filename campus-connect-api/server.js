import app from './app.js';
import { pool } from './db/pool.js';
const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => console.log(`CampusConnect API listening on ${PORT}`));
async function shutdown(signal) { console.log(`${signal}: closing server`); server.close(async () => { await pool.end(); process.exit(0); }); setTimeout(() => process.exit(1), 10000).unref(); }
process.on('SIGTERM', () => shutdown('SIGTERM')); process.on('SIGINT', () => shutdown('SIGINT'));
