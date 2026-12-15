import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

const dataDirectory = process.env.ALG_BOOKS_DATA_DIR ?? path.join(process.cwd(), ".data");
const databasePath = process.env.ALG_BOOKS_DB_PATH ?? path.join(dataDirectory, "algbooks.sqlite");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const sqlite = new Database(databasePath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = OFF");

export const db = drizzle(sqlite, { schema });

try {
  migrate(db, { migrationsFolder: path.join(process.cwd(), "src/db/migrations") });
  sqlite.pragma("foreign_keys = ON");
  const violations = sqlite.prepare("PRAGMA foreign_key_check").all();
  if (violations.length) {
    throw new Error(`SQLite foreign-key check failed with ${violations.length} violation(s).`);
  }
} catch (error) {
  sqlite.close();
  throw error;
}
