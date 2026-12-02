import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { pool } from '../db/pool.js';
describe('CampusConnect API', () => {
  it('reports process health without a database query', async () => {
    const res = await request(app).get('/healthz'); expect(res.status).toBe(200); expect(res.body.status).toBe('ok');
  });
  it('returns 404 for unknown routes', async () => { const res = await request(app).get('/not-a-route'); expect(res.status).toBe(404); });
  it('protects the RSVP endpoint', async () => { const res = await request(app).post('/events/1/rsvp'); expect(res.status).toBe(401); });
  it('rejects event creation without authentication', async () => { const res = await request(app).post('/events').send({}); expect(res.status).toBe(401); });
});
afterAll(async () => { await pool.end(); });
