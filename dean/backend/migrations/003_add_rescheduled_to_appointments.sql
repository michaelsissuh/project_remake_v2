-- Migration: add 'Rescheduled' value to appointments.status
-- Add this migration to be run against existing databases to allow the 'Rescheduled' status

ALTER TABLE appointments
  MODIFY COLUMN status ENUM('Pending','Approved','Declined','Rescheduled') DEFAULT 'Pending';

-- Note: For MySQL, MODIFY COLUMN rewrites the column definition to include the new enum value.
