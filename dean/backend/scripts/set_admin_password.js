import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';
const DB_NAME = process.env.DB_NAME || 'final_project';

async function main() {
  const [,, usernameArg, passwordArg] = process.argv;
  const username = usernameArg || process.env.ADMIN_USERNAME || 'admin';
  const password = passwordArg || process.env.ADMIN_PASSWORD;

  if (!password) {
    console.error('Usage: node set_admin_password.js [username] <password>\nOr set ADMIN_PASSWORD in .env');
    process.exit(1);
  }

  try {
    const conn = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASS,
      database: DB_NAME,
    });

    // Check if admin table exists
    const [tables] = await conn.query("SHOW TABLES LIKE 'admin'");
    if (tables.length === 0) {
      console.error("No 'admin' table found in database. Make sure the schema is imported.");
      await conn.end();
      process.exit(1);
    }

    const [rows] = await conn.query('SELECT * FROM admin WHERE username = ?', [username]);
    const hashed = await bcrypt.hash(password, 10);

    if (rows.length === 0) {
      await conn.query('INSERT INTO admin (username, password) VALUES (?, ?)', [username, hashed]);
      console.log(`Inserted admin user '${username}' with the provided password.`);
    } else {
      await conn.query('UPDATE admin SET password = ? WHERE username = ?', [hashed, username]);
      console.log(`Updated password for admin user '${username}'.`);
    }

    await conn.end();
  } catch (err) {
    console.error('Failed to set admin password:', err.message || err);
    process.exit(1);
  }
}

main();
