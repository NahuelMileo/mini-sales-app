// routes/sales.js — define los tres endpoints REST para ventas.
// Cada handler valida los datos en backend (segunda línea de defensa tras
// el frontend) y responde con mensajes de error descriptivos.
// Usar prepared statements previene SQL injection.

const router = require('express').Router();
const db = require('../db');

// GET /api/sales — lista todas las ventas y el promedio de scores
router.get('/', (_req, res) => {
  const sales = db.prepare(
    'SELECT * FROM sales ORDER BY created_at DESC'
  ).all();

  const { avg } = db.prepare(
    'SELECT ROUND(AVG(score), 2) AS avg FROM sales WHERE score IS NOT NULL'
  ).get();

  res.json({ sales, averageScore: avg ?? null });
});

// POST /api/sales — crea una nueva venta
router.post('/', (req, res) => {
  const { customer, product, amount, score } = req.body;

  if (!customer?.trim())  return res.status(400).json({ error: 'El campo "customer" es requerido.' });
  if (!product?.trim())   return res.status(400).json({ error: 'El campo "product" es requerido.' });
  if (amount == null)     return res.status(400).json({ error: 'El campo "amount" es requerido.' });

  const parsedAmount = Number(amount);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ error: '"amount" debe ser un número mayor a 0.' });
  }

  const parsedScore = score != null ? Number(score) : null;
  if (parsedScore !== null && (!Number.isInteger(parsedScore) || parsedScore < 1 || parsedScore > 5)) {
    return res.status(400).json({ error: '"score" debe ser un entero entre 1 y 5.' });
  }

  const { lastInsertRowid } = db.prepare(
    'INSERT INTO sales (customer, product, amount, score) VALUES (?, ?, ?, ?)'
  ).run(customer.trim(), product.trim(), parsedAmount, parsedScore);

  const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(lastInsertRowid);
  res.status(201).json(sale);
});

// POST /api/sales/:id/evaluate — asigna o actualiza el score de una venta
router.post('/:id/evaluate', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { score } = req.body;

  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ error: '"score" debe ser un entero entre 1 y 5.' });
  }

  const existing = db.prepare('SELECT id FROM sales WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Venta no encontrada.' });

  db.prepare('UPDATE sales SET score = ? WHERE id = ?').run(score, id);
  const updated = db.prepare('SELECT * FROM sales WHERE id = ?').get(id);
  res.json(updated);
});

module.exports = router;
