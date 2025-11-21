-- Migration: add 'Dismissed' value to complaints.status enum
-- Add this migration to be run against existing databases to allow the 'Dismissed' status

ALTER TABLE complaints
  MODIFY COLUMN status ENUM('Pending','Resolved','Closed','Dismissed') DEFAULT 'Pending';

-- Note: For MySQL, MODIFY COLUMN rewrites the column definition to include the new enum value.
