const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: 5432,
});

app.get('/api/health', async (_, res) => {
  try { await pool.query('SELECT 1'); res.json({ api: 'ok', db: 'ok' }); }
  catch { res.status(500).json({ api: 'ok', db: 'erro' }); }
});

app.get('/api/equipamentos', async (_, res) => {
  const r = await pool.query('SELECT * FROM equipamentos ORDER BY id DESC');
  res.json(r.rows);
});

app.post('/api/equipamentos', async (req, res) => {
  const { nome, unidade, setor, patrimonio, status } = req.body;
  try {
    const r = await pool.query(
      'INSERT INTO equipamentos (nome,unidade,setor,patrimonio,status) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [nome, unidade, setor, patrimonio, status || 'Ativo']);
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(400).json({ erro: e.message }); }
});

app.put('/api/equipamentos/:id', async (req, res) => {
  const { nome, unidade, setor, patrimonio, status } = req.body;
  try {
    const r = await pool.query(
      'UPDATE equipamentos SET nome=$1,unidade=$2,setor=$3,patrimonio=$4,status=$5 WHERE id=$6 RETURNING *',
      [nome, unidade, setor, patrimonio, status, req.params.id]);
    res.json(r.rows[0]);
  } catch (e) { res.status(400).json({ erro: e.message }); }
});

app.delete('/api/equipamentos/:id', async (req, res) => {
  await pool.query('DELETE FROM equipamentos WHERE id=$1', [req.params.id]);
  res.status(204).end();
});

app.listen(process.env.PORT || 3000, () => console.log('API rodando'));