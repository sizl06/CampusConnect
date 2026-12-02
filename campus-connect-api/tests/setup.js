import fs from 'node:fs';
if (fs.existsSync('.env')) process.loadEnvFile('.env');
process.env.JWT_SECRET ||= 'vitest-only-secret';
process.env.DATABASE_URL ||= 'postgresql://postgres:postgres@127.0.0.1:5432/campus_connect';
