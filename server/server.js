import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(compression());
app.use(morgan('dev'));

// Folder for tafseer DBs
const dbFolder = path.join(__dirname, 'databases');
if (!fs.existsSync(dbFolder)) fs.mkdirSync(dbFolder);

// Utility functions
function all(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}
function get(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });
}

// Urdu name helper
function urduName(base) {
  const map = {
    moin: "معین",
    ibnKaseer: "ابن کثیر",
    jalalain: "جلالین",
    mazhari: "مظہری",
    qasimi: "قاسمی",
  };
  return map[base] || base;
}

// Detect tafseer DBs dynamically
function getAvailableTafseers() {
  const files = fs.readdirSync(dbFolder).filter(f => f.endsWith('.db'));
  return files.map(f => ({
    file: f,
    base: path.parse(f).name,
    label: urduName(path.parse(f).name)
  }));
}

app.get('/api/tafsirs', (req, res) => res.json(getAvailableTafseers()));

// SURAH list
app.get('/api/surahs', async (req, res) => {
  try {
    const firstDbPath = path.join(dbFolder, getAvailableTafseers()[0].file);
    const db = new sqlite3.Database(firstDbPath);
    const rows = await all(
      db,
      "SELECT Id AS id, Name AS name, Verse AS verse_count FROM ChapterProperty ORDER BY Id;"
    );
    db.close();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// AYAHS for a surah
app.get('/api/surahs/:id/ayahs', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const firstDbPath = path.join(dbFolder, getAvailableTafseers()[0].file);
    const db = new sqlite3.Database(firstDbPath);
    const row = await get(
      db,
      "SELECT Verse AS verse_count FROM ChapterProperty WHERE Id=?;",
      [id]
    );
    db.close();
    if (!row) return res.status(404).json({ error: "Surah not found" });
    res.json({
      count: row.verse_count,
      ayahs: Array.from({ length: row.verse_count }, (_, i) => i + 1),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// AYAH Arabic + Translation + Tafseer
app.get('/api/ayah', async (req, res) => {
  const chapter = parseInt(req.query.chapter);
  const verse = parseInt(req.query.verse);
  const tafseer = req.query.tafseer;
  if (!tafseer) return res.status(400).json({ error: "No tafseer selected" });

  const tafseerPath = path.join(dbFolder, tafseer + ".db");
  if (!fs.existsSync(tafseerPath))
    return res.status(404).json({ error: "DB not found" });

  const db = new sqlite3.Database(tafseerPath, sqlite3.OPEN_READONLY);
  try {
    const row = await get(
      db,
      "SELECT Arabic, tr, talighe FROM quran WHERE chapter=? AND verse=? LIMIT 1;",
      [chapter, verse]
    );
    db.close();
    if (!row) return res.status(404).json({ error: "Ayah not found" });
    res.json({
      arabic: row.Arabic || "—",
      translation: row.tr || "—",
      tafseer: row.talighe || "تفسیر دستیاب نہیں"
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 5050;
app.listen(PORT, () =>
  console.log("✅ Server running on http://localhost:" + PORT)
);
