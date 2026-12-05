const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: 5432,
});

async function iniciarBanco() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      usuario VARCHAR(50) UNIQUE NOT NULL,
      senha_hash VARCHAR(100) NOT NULL,
      criado_em TIMESTAMP DEFAULT NOW()
    )`);
  await pool.query(
    "ALTER TABLE equipamentos ADD COLUMN IF NOT EXISTS unidade VARCHAR(100) NOT NULL DEFAULT 'Não informada'"
  );

  const admin = process.env.ADMIN_USER || 'admin';
  const existe = await pool.query('SELECT 1 FROM usuarios WHERE usuario=$1', [admin]);
  if (existe.rowCount === 0) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASS || 'admin123', 10);
    await pool.query('INSERT INTO usuarios (usuario, senha_hash) VALUES ($1,$2)', [admin, hash]);
    console.log(`Usuário "${admin}" criado`);
  }
}

function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Token ausente' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}

app.get('/api/health', async (_, res) => {
  try { await pool.query('SELECT 1'); res.json({ api: 'ok', db: 'ok' }); }
  catch { res.status(500).json({ api: 'ok', db: 'erro' }); }
});

app.post('/api/login', async (req, res) => {
  const { usuario, senha } = req.body || {};
  if (!usuario || !senha) return res.status(400).json({ erro: 'Informe usuário e senha' });
  const r = await pool.query('SELECT * FROM usuarios WHERE usuario=$1', [usuario]);
  const u = r.rows[0];
  if (!u || !(await bcrypt.compare(senha, u.senha_hash))) {
    return res.status(401).json({ erro: 'Usuário ou senha incorretos' });
  }
  const token = jwt.sign({ id: u.id, usuario: u.usuario }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, usuario: u.usuario });
});

app.get('/api/me', autenticar, (req, res) => res.json(req.user));

app.get('/api/equipamentos', autenticar, async (_, res) => {
  const r = await pool.query('SELECT * FROM equipamentos ORDER BY id DESC');
  res.json(r.rows);
});

app.post('/api/equipamentos', autenticar, async (req, res) => {
  const { nome, unidade, setor, patrimonio, status } = req.body;
  try {
    const r = await pool.query(
      'INSERT INTO equipamentos (nome,unidade,setor,patrimonio,status) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [nome, unidade, setor, patrimonio, status || 'Ativo']);
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(400).json({ erro: e.message }); }
});

app.put('/api/equipamentos/:id', autenticar, async (req, res) => {
  const { nome, unidade, setor, patrimonio, status } = req.body;
  try {
    const r = await pool.query(
      'UPDATE equipamentos SET nome=$1,unidade=$2,setor=$3,patrimonio=$4,status=$5 WHERE id=$6 RETURNING *',
      [nome, unidade, setor, patrimonio, status, req.params.id]);
    res.json(r.rows[0]);
  } catch (e) { res.status(400).json({ erro: e.message }); }
});

app.delete('/api/equipamentos/:id', autenticar, async (req, res) => {
  await pool.query('DELETE FROM equipamentos WHERE id=$1', [req.params.id]);
  res.status(204).end();
});

iniciarBanco()
  .then(() => app.listen(process.env.PORT || 3000, () => console.log('API rodando')))
  .catch(err => { console.error('Falha ao iniciar:', err); process.exit(1); });