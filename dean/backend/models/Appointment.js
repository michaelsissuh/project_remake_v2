// appointments table schema
// Run this in MySQL if not already created:

/*
CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  date DATE NOT NULL,
  time VARCHAR(20) NOT NULL,
  reason TEXT,
  -- Optional admin message stored when admin approves/declines or reschedules
  admin_message TEXT,
  -- include 'Rescheduled' so admin can move an appointment and student sees the new date/time
  status ENUM('Pending','Approved','Declined','Rescheduled') DEFAULT 'Pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
*/
