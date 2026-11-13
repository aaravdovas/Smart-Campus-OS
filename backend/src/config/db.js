import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database file will be saved automatically as backend/database.sqlite
const dbPath = path.join(__dirname, '../../database.sqlite');

let dbInstance = null;

export async function getDatabase() {
  if (!dbInstance) {
    dbInstance = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
    // Enable foreign key constraints in SQLite
    await dbInstance.exec('PRAGMA foreign_keys = ON;');
  }
  return dbInstance;
}

export async function testDatabaseConnection() {
  try {
    const db = await getDatabase();
    const result = await db.get("SELECT sqlite_version() as version");
    console.log(`✅ SQLite Database Connected Successfully! (SQLite Version: ${result.version})`);
    return true;
  } catch (error) {
    console.error('❌ SQLite Connection Error:', error.message);
    return false;
  }
}

export default getDatabase;