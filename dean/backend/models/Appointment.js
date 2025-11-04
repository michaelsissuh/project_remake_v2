// appointments table schema
// Run this in MySQL if not already created:

/*
CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  studentId INT NOT NULL,
  date DATE NOT NULL,
  time VARCHAR(20) NOT NULL,
  reason TEXT,
  -- Optional admin message stored when admin approves/declines or reschedules
  admin_message TEXT,
  status ENUM('Pending','Approved','Declined') DEFAULT 'Pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
);
*/
