import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASS = process.env.DB_PASS || "";
const DB_NAME = process.env.DB_NAME || "final_project"; // Default to 'final_project' if not set in .env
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

    console.log(`Dropping and recreating database \`${DB_NAME}\` (if exists)...`);
    // Use backticks and escape database name
    const createDbSql = `DROP DATABASE IF EXISTS \`${DB_NAME}\`; CREATE DATABASE \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`;
    await connection.query(createDbSql);

    console.log(`Importing schema from ${SQL_FILE} into \`${DB_NAME}\`...`);
    await connection.changeUser({ database: DB_NAME });

    // Some schema files may contain multiple CREATE statements; execute them
    await connection.query(sql);

    console.log("Database recreated and schema imported successfully.");

    // Ensure admin user exists and set password (OVERWRITES existing admin password).
    // Defaults: username='admin', password='CentralAdmin321' unless overridden in .env
    const adminUser = process.env.ADMIN_USERNAME || "admin";
    const adminPass = process.env.ADMIN_PASSWORD || "CentralAdmin321";

    try {
      console.log(`Ensuring admin user '${adminUser}' exists; inserting or updating password...`);
      const hashed = await bcrypt.hash(adminPass, 10);
      // Use INSERT ... ON DUPLICATE KEY UPDATE to overwrite password when username already exists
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
