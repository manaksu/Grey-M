const express = require('express');
const { Pool, types } = require('pg');

// Keep DATE columns as 'YYYY-MM-DD' strings so no timezone shift can move them a day.
types.setTypeParser(1082, value => value);
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

const pool = new Pool({
  user: process.env.PGUSER || 'neuro_user',
  password: process.env.PGPASSWORD || 'neuro_pass',
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || 'neuro_tracker'
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static('public'));

const SUGGESTED_TOPICS = [
  'Neuron & Synapse',
  'Action Potentials',
  'Neurotransmitters',
  'Sensory Systems',
  'Motor Control',
  'Memory & Learning',
  'Hippocampus',
  'Frontal Cortex',
  'Emotion & Amygdala',
  'Consciousness & Cognition'
];

const initializeSchema = async () => {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM topics');
  if (rows[0].n === 0) {
    for (const name of [...SUGGESTED_TOPICS].reverse()) {
      await pool.query('INSERT INTO topics (name) VALUES ($1) ON CONFLICT DO NOTHING', [name]);
    }
  }
  await pool.query(`
    INSERT INTO settings (key, value)
    VALUES ('plan_start', date_trunc('week', CURRENT_DATE)::date::text)
    ON CONFLICT (key) DO NOTHING
  `);
  console.log('Schema initialized');
};

// TOPICS
app.get('/api/topics', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.id, t.name, t.created_at,
        COUNT(e.id) as entry_count,
        COALESCE(SUM(e.minutes), 0) as total_minutes,
        CASE WHEN COUNT(e.id) > 0 THEN ROUND(AVG(e.confidence)::numeric, 2)::float ELSE 0 END as avg_confidence
      FROM topics t
      LEFT JOIN entries e ON t.id = e.topic_id
      GROUP BY t.id, t.name, t.created_at
      ORDER BY t.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/topics', async (req, res) => {
  const { name } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO topics (name) VALUES ($1) RETURNING *',
      [name]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/topics/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM topics WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ENTRIES
app.get('/api/entries/:topicId', async (req, res) => {
  const { topicId } = req.params;
  try {
    const result = await pool.query(
      `SELECT id, topic_id, type, date, minutes, confidence, body, source_link, created_at
       FROM entries WHERE topic_id = $1 ORDER BY date DESC`,
      [topicId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/entries', async (req, res) => {
  const { topic_id, type, date, minutes, confidence, body, source_link } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO entries (topic_id, type, date, minutes, confidence, body, source_link)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [topic_id, type, date, minutes, confidence, body, source_link || null]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/entries/:id', async (req, res) => {
  const { id } = req.params;
  const { type, date, minutes, confidence, body, source_link } = req.body;
  try {
    const result = await pool.query(
      `UPDATE entries SET type = $1, date = $2, minutes = $3, confidence = $4, body = $5, source_link = $6
       WHERE id = $7 RETURNING *`,
      [type, date, minutes, confidence, body, source_link || null, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/entries/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM entries WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// IMAGES
app.post('/api/images', upload.single('file'), async (req, res) => {
  const { entry_id } = req.body;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const allowedMimes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  if (!allowedMimes.includes(file.mimetype)) {
    return res.status(400).json({ error: 'Only PNG, JPEG, GIF, and WebP allowed' });
  }

  if (file.size > 10 * 1024 * 1024) {
    return res.status(400).json({ error: 'File must be under 10 MB' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO images (entry_id, filename, mime_type, data)
       VALUES ($1, $2, $3, $4) RETURNING id, filename, mime_type, uploaded_at`,
      [entry_id || null, file.originalname, file.mimetype, file.buffer]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/images/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'SELECT mime_type, data FROM images WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Image not found' });
    }
    const { mime_type, data } = result.rows[0];
    res.set('Content-Type', mime_type);
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/images/entry/:entryId', async (req, res) => {
  const { entryId } = req.params;
  try {
    const result = await pool.query(
      'SELECT id, filename, mime_type, uploaded_at FROM images WHERE entry_id = $1 ORDER BY uploaded_at DESC',
      [entryId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/images/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM images WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PLAN: weeks are 7-day blocks counted from the plan start date
const PLAN_LENGTH = 52;

const getPlanStart = async () => {
  const { rows } = await pool.query(`SELECT value FROM settings WHERE key = 'plan_start'`);
  return rows[0].value;
};

app.get('/api/settings', async (req, res) => {
  try {
    res.json({ plan_start: await getPlanStart() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', async (req, res) => {
  const { plan_start } = req.body;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(plan_start || '') || isNaN(Date.parse(plan_start))) {
    return res.status(400).json({ error: 'plan_start must be a YYYY-MM-DD date' });
  }
  try {
    await pool.query(
      `INSERT INTO settings (key, value) VALUES ('plan_start', $1)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [plan_start]
    );
    res.json({ plan_start });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/weeks', async (req, res) => {
  try {
    const planStart = await getPlanStart();
    const meta = await pool.query(
      `SELECT ((CURRENT_DATE - $1::date) / 7 + 1)::int AS current_week,
              CURRENT_DATE < $1::date AS not_started`,
      [planStart]
    );
    const activity = await pool.query(`
      SELECT ((date - $1::date) / 7 + 1)::int AS week,
             SUM(minutes)::int AS minutes,
             COUNT(*)::int AS entries
      FROM entries
      WHERE date >= $1::date AND date < $1::date + $2 * 7
      GROUP BY 1
    `, [planStart, PLAN_LENGTH]);
    const { current_week, not_started } = meta.rows[0];
    res.json({
      plan_start: planStart,
      total_weeks: PLAN_LENGTH,
      current_week: not_started ? 0 : current_week,
      weeks: activity.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/weeks/:week/entries', async (req, res) => {
  const week = parseInt(req.params.week, 10);
  if (!Number.isInteger(week) || week < 1 || week > PLAN_LENGTH) {
    return res.status(400).json({ error: `Week must be 1-${PLAN_LENGTH}` });
  }
  try {
    const range = await pool.query(
      `SELECT ($1::date + ($2 - 1) * 7)::text AS start_date,
              ($1::date + ($2 - 1) * 7 + 6)::text AS end_date`,
      [await getPlanStart(), week]
    );
    const { start_date, end_date } = range.rows[0];
    const result = await pool.query(`
      SELECT e.id, e.topic_id, t.name AS topic_name, e.type, e.date, e.minutes,
             e.confidence, e.body, e.source_link, e.created_at
      FROM entries e JOIN topics t ON t.id = e.topic_id
      WHERE e.date BETWEEN $1 AND $2
      ORDER BY e.date DESC, e.created_at DESC
    `, [start_date, end_date]);
    res.json({ week, start_date, end_date, entries: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PROGRESS STATS
app.get('/api/progress', async (req, res) => {
  try {
    const totalResult = await pool.query(`
      SELECT COALESCE(SUM(minutes), 0)::int AS total_minutes,
             COUNT(*)::int AS entry_count,
             ROUND(AVG(confidence)::numeric, 2)::float AS avg_confidence
      FROM entries
    `);
    const { total_minutes, entry_count, avg_confidence } = totalResult.rows[0];

    const daysResult = await pool.query(
      `SELECT DISTINCT date::text AS d FROM entries WHERE date <= CURRENT_DATE ORDER BY d DESC`
    );
    const studied = new Set(daysResult.rows.map(r => r.d));
    const todayResult = await pool.query(`SELECT CURRENT_DATE::text AS today`);
    const cursor = new Date(todayResult.rows[0].today + 'T00:00:00Z');
    if (!studied.has(cursor.toISOString().slice(0, 10))) {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    let streak = 0;
    while (studied.has(cursor.toISOString().slice(0, 10))) {
      streak++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }

    const chartResult = await pool.query(`
      SELECT days.d::date::text AS date, COALESCE(SUM(e.minutes), 0)::int AS minutes
      FROM generate_series(CURRENT_DATE - 13, CURRENT_DATE, INTERVAL '1 day') AS days(d)
      LEFT JOIN entries e ON e.date = days.d::date
      GROUP BY days.d
      ORDER BY days.d
    `);

    res.json({
      total_minutes,
      entry_count,
      avg_confidence,
      streak,
      chart_data: chartResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await initializeSchema();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();
