const CATEGORIES = ['Tech', 'Cultural', 'Sports'];
export function validateEvent(req, res, next) {
  const { title, club, category, date, seats } = req.body || {};
  const errors = [];
  if (typeof title !== 'string' || !title.trim()) errors.push('title is required');
  if (typeof club !== 'string' || !club.trim()) errors.push('club is required');
  if (!CATEGORIES.includes(category)) errors.push('category must be Tech, Cultural or Sports');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push('date must be YYYY-MM-DD');
  if (!Number.isInteger(Number(seats)) || Number(seats) < 1) errors.push('seats must be a positive integer');
  if (errors.length) return res.status(400).json({ error: errors.join('. ') });
  next();
}
