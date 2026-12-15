const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const ALLOWED_STATUSES = [
  'В наличии',
  'Выдано сотруднику',
  'На обслуживании',
  'Списано',
];

// Health
app.get('/api/', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// CATEGORIES 
app.get('/api/categories', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, name FROM categories ORDER BY name');
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// EQUIPMENT
app.get('/api/equipment', async (req, res) => {
  try {
    const { search } = req.query;
    let query = `
      SELECT e.id, e.name, e.manufacturer, e.model,
             e.inventory_number, e.status,
             e.category_id, c.name AS category_name
      FROM equipment e
      LEFT JOIN categories c ON c.id = e.category_id
    `;
    const params = [];
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      query += ` WHERE e.name ILIKE $1 OR e.inventory_number ILIKE $1`;
    }
    query += ' ORDER BY e.id DESC';

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Получить 
app.get('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT e.id, e.name, e.manufacturer, e.model,
              e.inventory_number, e.status,
              e.category_id, c.name AS category_name
       FROM equipment e
       LEFT JOIN categories c ON c.id = e.category_id
       WHERE e.id = $1`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Не найдено' });
    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Добавить
app.post('/api/equipment', async (req, res) => {
  try {
    const { name, manufacturer, model, inventory_number, status, category_id } = req.body;
    if (!name || !manufacturer || !model || !inventory_number) {
      return res.status(400).json({ error: 'Заполните обязательные поля' });
    }
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Недопустимый статус' });
    }
    const { rows } = await pool.query(
      `INSERT INTO equipment (name, manufacturer, model, inventory_number, status, category_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, manufacturer, model, inventory_number, status || 'В наличии', category_id || null]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    console.error(e);
    if (e.code === '23505') {
      return res.status(409).json({ error: 'Инвентарный номер уже существует' });
    }
    res.status(500).json({ error: e.message });
  }
});

// Обновить
app.put('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, manufacturer, model, inventory_number, status, category_id } = req.body;
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Недопустимый статус' });
    }
    const { rows } = await pool.query(
      `UPDATE equipment
       SET name = $1, manufacturer = $2, model = $3,
           inventory_number = $4, status = $5, category_id = $6
       WHERE id = $7 RETURNING *`,
      [name, manufacturer, model, inventory_number, status, category_id || null, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Не найдено' });
    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    if (e.code === '23505') {
      return res.status(409).json({ error: 'Инвентарный номер уже существует' });
    }
    res.status(500).json({ error: e.message });
  }
});

// Удалить
app.delete('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query('DELETE FROM equipment WHERE id = $1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Не найдено' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});