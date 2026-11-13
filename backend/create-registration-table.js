import { getDatabase } from "./src/config/db.js";

async function createRegistrationTable() {
  let db;

  try {
    db = await getDatabase();

    await db.exec(`
      CREATE TABLE IF NOT EXISTS registration_requests (

        request_id INTEGER PRIMARY KEY AUTOINCREMENT,

        requested_role TEXT NOT NULL
          CHECK (
            requested_role IN (
              'Student',
              'Faculty',
              'College Admin'
            )
          ),

        full_name TEXT NOT NULL,

        email TEXT NOT NULL COLLATE NOCASE UNIQUE,

        institutional_id TEXT NOT NULL,

        department TEXT,

        semester INTEGER,

        designation TEXT,

        admin_office TEXT,

        password_hash TEXT NOT NULL,

        status TEXT NOT NULL DEFAULT 'pending'
          CHECK (
            status IN (
              'pending',
              'approved',
              'rejected'
            )
          ),

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        reviewed_at DATETIME,

        reviewed_by INTEGER,

        FOREIGN KEY (reviewed_by)
          REFERENCES users(user_id)
      );
    `);

    await db.exec(`
      CREATE INDEX IF NOT EXISTS
      idx_registration_requests_status
      ON registration_requests(status, created_at);
    `);

    console.log(
      "Registration Requests Table is ready!"
    );

    console.log(
      "Existing SQLite tables and records were preserved."
    );

  } catch (error) {
    console.error(
      "Registration Table Error:",
      error
    );

    process.exitCode = 1;

  } finally {
    if (db) {
      await db.close();
    }
  }
}

createRegistrationTable();