-- Migration: Add name and email columns to students for student signup

ALTER TABLE students
  ADD COLUMN IF NOT EXISTS name VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE NULL;
