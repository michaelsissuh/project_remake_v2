-- Migration: Add admin_message column to complaints table
-- Run this against your MySQL database used by the app. Example:
-- mysql -u root -p your_database_name < 001_add_admin_message_to_complaints.sql

-- The column will only be added if it doesn't already exist (MySQL 8+ supports IF NOT EXISTS).
ALTER TABLE complaints
  ADD COLUMN IF NOT EXISTS admin_message TEXT NULL;

-- Optional: verify the change
-- SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE FROM information_schema.COLUMNS
-- WHERE TABLE_SCHEMA = 'your_database_name' AND TABLE_NAME = 'complaints' AND COLUMN_NAME = 'admin_message';

-- Rollback (if needed):
-- ALTER TABLE complaints DROP COLUMN IF EXISTS admin_message;