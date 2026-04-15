import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// This script recreates a fresh database named `final_project` using the
// existing `schema.sql` and ensures a default admin user exists.

dotenv.config();

const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASS = process.env.DB_PASS || "";
// Target DB name is intentionally fixed to 'final_project'
const DB_NAME = "final_project";

// Resolve __dirname correctly in ES modules and build the path to schema.sql
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQL_FILE = path.resolve(__dirname, "..", "schema.sql");

async function run() {
  try {
    if (!fs.existsSync(SQL_FILE)) {
      throw new Error(`SQL file not found: ${SQL_FILE}`);
    }

    const sql = fs.readFileSync(SQL_FILE, "utf8");

    console.log(`Connecting to MySQL server ${DB_HOST} as ${DB_USER}...`);
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASS,
      multipleStatements: true,
    });

    // Create the database only if it doesn't already exist. Do NOT drop any existing DB.
    const [databases] = await connection.query("SHOW DATABASES LIKE ?", [DB_NAME]);
    const dbExists = Array.isArray(databases) && databases.length > 0;

    if (!dbExists) {
      console.log(`Database \`${DB_NAME}\` not found. Creating and importing schema...`);
      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
      await connection.changeUser({ database: DB_NAME });
      console.log(`Importing schema from ${SQL_FILE} into \`${DB_NAME}\`...`);
      await connection.query(sql);
      console.log(`Database '${DB_NAME}' created and schema imported successfully.`);
    } else {
      console.log(`Database \`${DB_NAME}\` already exists — skipping schema import to avoid modifying existing data.`);
      await connection.changeUser({ database: DB_NAME });
    }

    // Ensure admin user exists and set password to the required default.
    const adminUser = process.env.ADMIN_USERNAME || "admin";
    const adminPass = process.env.ADMIN_PASSWORD || "CentralAdmin321";

    try {
      console.log(`Ensuring admin user '${adminUser}' exists; inserting or updating password...`);
      const hashed = await bcrypt.hash(adminPass, 10);
      await connection.query(
        "INSERT INTO admin (username, password) VALUES (?, ?) ON DUPLICATE KEY UPDATE password = VALUES(password)",
        [adminUser, hashed]
      );
      console.log(`Admin user '${adminUser}' inserted/updated with the configured password.`);
    } catch (seedErr) {
      console.warn("Failed to ensure admin user:", seedErr.message || seedErr);
    }

    await connection.end();
  } catch (err) {
    console.error("Failed to recreate database:", err.message || err);
    process.exit(1);
  }
}

run();
