import { Router } from 'express';
import { pool } from '../db/pool.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
const router = Router();
router.get('/me/rsvps', requireAuth, async (req, res) => {
  const { rows } = await pool.query(`SELECT e.id,e.title,e.club,e.category,e.event_date AS date,e.location,r.created_at
    FROM rsvps r JOIN events e ON e.id=r.event_id WHERE r.user_id=$1 ORDER BY e.event_date`, [req.user.id]);
  res.json({ rsvps: rows });
});
router.get('/', requireAuth, requireRole('admin'), async (_req, res) => {
  const { rows } = await pool.query('SELECT id,name,email,role FROM users ORDER BY id'); res.json({ users: rows });
});
export default router;
