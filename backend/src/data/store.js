const fs = require('fs/promises');
const path = require('path');

const dataDir = path.join(__dirname, '..', '..', '..', 'data');
const databasePath = path.join(dataDir, 'nano-security.sqlite');

let database;

function getDatabase() {
  if (database) return database;

  try {
    const { DatabaseSync } = require('node:sqlite');
    database = new DatabaseSync(databasePath);

    database.exec(`
      CREATE TABLE IF NOT EXISTS app_data (
        name TEXT NOT NULL,
        item_key TEXT NOT NULL,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (name, item_key)
      )
    `);

    return database;
  } catch (_error) {
    return null;
  }
}

async function readSeed(fileName, fallback) {
  const filePath = path.join(dataDir, fileName);

  try {
    const content = await fs.readFile(filePath, 'utf8');
    const trimmed = content.trim();
    return trimmed ? JSON.parse(trimmed) : fallback;
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw new Error(`Falha ao ler ${fileName}: ${error.message}`);
  }
}

function keyForItem(item, index) {
  return String(item && item.id ? item.id : index + 1);
}

function readFromDatabase(fileName, fallback) {
  const db = getDatabase();
  if (!db) return null;

  const rows = db
    .prepare('SELECT item_key, data FROM app_data WHERE name = ? ORDER BY rowid ASC')
    .all(fileName);

  if (!rows.length) return null;

  if (Array.isArray(fallback)) {
    return rows.map((row) => JSON.parse(row.data));
  }

  const settingsRow = rows.find((row) => row.item_key === 'settings') || rows[0];
  return JSON.parse(settingsRow.data);
}

function writeToDatabase(fileName, data) {
  const db = getDatabase();
  if (!db) return false;

  const now = new Date().toISOString();
  const insert = db.prepare(`
    INSERT OR REPLACE INTO app_data (name, item_key, data, updated_at)
    VALUES (?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  db.prepare('DELETE FROM app_data WHERE name = ?').run(fileName);

  if (Array.isArray(data)) {
    data.forEach((item, index) => {
      insert.run(fileName, keyForItem(item, index), JSON.stringify(item), now);
    });
  } else {
    insert.run(fileName, 'settings', JSON.stringify(data), now);
  }

  db.exec('COMMIT');
  return true;
}

async function readJson(fileName, fallback = []) {
  const stored = readFromDatabase(fileName, fallback);
  if (stored) return stored;

  const seeded = await readSeed(fileName, fallback);
  writeToDatabase(fileName, seeded);
  return seeded;
}

async function writeJson(fileName, data) {
  await fs.mkdir(dataDir, { recursive: true });

  if (!writeToDatabase(fileName, data)) {
    const filePath = path.join(dataDir, fileName);
    await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }
}

module.exports = {
  readJson,
  writeJson
};
