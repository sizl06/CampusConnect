import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const tokenFor = (user) => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '2h' });
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !EMAIL.test(email) || typeof password !== 'string' || password.length < 8)
    return res.status(400).json({ error: 'Name, valid email and password (at least 8 characters) are required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await pool.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,role', [name.trim(), email.trim().toLowerCase(), hash]);
    const user = rows[0]; res.status(201).json({ token: tokenFor(user), user });
  } catch (err) { if (err.code === '23505') return res.status(409).json({ error: 'Email is already registered' }); throw err; }
});
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'Email and password are required' });
  const { rows } = await pool.query('SELECT id,name,email,role,password_hash FROM users WHERE email=$1', [email.trim().toLowerCase()]);
  const row = rows[0];
  if (!row?.password_hash || !(await bcrypt.compare(password, row.password_hash))) return res.status(401).json({ error: 'Invalid email or password' });
  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  res.json({ token: tokenFor(user), user });
});
router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT id,name,email,role FROM users WHERE id=$1', [req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: 'User not found' });
  res.json({ user: rows[0] });
});
export default router;
