import { Router } from 'express';
import { pool } from '../db/pool.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateEvent } from '../middleware/validateEvent.js';
const router = Router();
const cache = new Map();
const TTL = 30_000;
const clearCache = () => cache.clear();
const eventSelect = `SELECT e.id,e.title,e.club,e.category,e.event_date AS date,e.seats,e.description,e.location,
  COUNT(r.id)::int AS registered,(e.seats-COUNT(r.id))::int AS seats_left
  FROM events e LEFT JOIN rsvps r ON r.event_id=e.id`;
router.get('/', async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit || '20', 10) || 20));
  const category = req.query.category || 'All'; const search = String(req.query.search || '').trim().toLowerCase();
  const key = JSON.stringify({ page, limit, category, search }); const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return res.json({ ...hit.data, cached: true });
  const values = []; const where = [];
  if (category !== 'All') { values.push(category); where.push(`e.category=$${values.length}`); }
  if (search) { values.push(`%${search}%`); where.push(`(LOWER(e.title) LIKE $${values.length} OR LOWER(e.club) LIKE $${values.length})`); }
  const clause = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  const count = await pool.query(`SELECT COUNT(*)::int AS total FROM events e${clause}`, values);
  const offset = (page - 1) * limit;
  const data = await pool.query(`${eventSelect}${clause} GROUP BY e.id ORDER BY e.event_date,e.id LIMIT $${values.length+1} OFFSET $${values.length+2}`, [...values, limit, offset]);
  const payload = { events: data.rows, page, limit, total: count.rows[0].total, pages: Math.ceil(count.rows[0].total / limit) };
  cache.set(key, { at: Date.now(), data: payload }); res.json(payload);
});
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query(`${eventSelect} WHERE e.id=$1 GROUP BY e.id`, [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Event not found' }); res.json({ event: rows[0] });
});
router.post('/', requireAuth, requireRole('admin'), validateEvent, async (req, res) => {
  const { title, club, category, date, seats, description = '', location = 'Campus' } = req.body;
  const { rows } = await pool.query('INSERT INTO events(title,club,category,event_date,seats,description,location) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,title,club,category,event_date AS date,seats,description,location', [title.trim(), club.trim(), category, date, Number(seats), description, location]);
  clearCache(); res.status(201).json({ event: rows[0] });
});
router.put('/:id', requireAuth, requireRole('admin'), validateEvent, async (req, res) => {
  const { title, club, category, date, seats, description = '', location = 'Campus' } = req.body;
  const { rows } = await pool.query('UPDATE events SET title=$1,club=$2,category=$3,event_date=$4,seats=$5,description=$6,location=$7 WHERE id=$8 RETURNING id,title,club,category,event_date AS date,seats,description,location', [title.trim(), club.trim(), category, date, Number(seats), description, location, req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Event not found' }); clearCache(); res.json({ event: rows[0] });
});
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const result = await pool.query('DELETE FROM events WHERE id=$1', [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Event not found' }); clearCache(); res.json({ message: 'Event deleted' });
});
router.post('/:id/rsvp', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query('INSERT INTO rsvps(user_id,event_id) SELECT $1,id FROM events WHERE id=$2 AND (SELECT COUNT(*) FROM rsvps WHERE event_id=$2)<seats RETURNING id', [req.user.id, req.params.id]);
    if (!rows[0]) { const exists = await pool.query('SELECT id FROM events WHERE id=$1', [req.params.id]); return res.status(exists.rowCount ? 409 : 404).json({ error: exists.rowCount ? 'Event is full' : 'Event not found' }); }
    clearCache(); res.status(201).json({ message: 'RSVP confirmed' });
  } catch (err) { if (err.code === '23505') return res.status(409).json({ error: 'Already registered' }); throw err; }
});
router.delete('/:id/rsvp', requireAuth, async (req, res) => {
  const result = await pool.query('DELETE FROM rsvps WHERE event_id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'RSVP not found' }); clearCache(); res.json({ message: 'RSVP cancelled' });
});
export default router;
