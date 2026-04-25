import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function createOTPTable() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  const query = `CREATE TABLE IF NOT EXISTS email_otps (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    attempts INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_expires_at (expires_at)
  )`;

  try {
    await pool.execute(query);
    console.log('OTP table created successfully');
  } catch (error) {
    console.error('Error creating OTP table:', error);
  } finally {
    await pool.end();
  }
}

createOTPTable();