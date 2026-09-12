const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, name, inputs, result, created_at FROM scenarios WHERE user_id = $1 ORDER BY created_at DESC',
    [req.userId]
  );
  res.json({ scenarios: rows });
});

router.post('/', async (req, res) => {
  const { name, inputs, result } = req.body;
  if (!name || !inputs || !result) {
    return res.status(400).json({ error: 'name, inputs, and result are required' });
  }
  const { rows } = await pool.query(
    'INSERT INTO scenarios (user_id, name, inputs, result) VALUES ($1, $2, $3, $4) RETURNING id, name, inputs, result, created_at',
    [req.userId, name, inputs, result]
  );
  res.status(201).json({ scenario: rows[0] });
});

router.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM scenarios WHERE id = $1 AND user_id = $2', [req.params.id, req.userId]);
  if (rowCount === 0) {
    return res.status(404).json({ error: 'Scenario not found' });
  }
  res.status(204).end();
});

module.exports = router;
