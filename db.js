import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "glasanje.db");
const db = new Database(dbPath);

db.prepare(`
  CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    surname TEXT NOT NULL,
    vote TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

export default db;
