import db from "../models/db.js";

const id = process.argv[2];
if (!id) {
  console.error("Usage: node checkAppointment.js <id>");
  process.exit(1);
}

(async () => {
  try {
    const [rows] = await db.query("SELECT * FROM appointments WHERE id = ?", [id]);
    if (!rows || rows.length === 0) {
      console.log(`Appointment with id=${id} not found.`);
    } else {
      console.log(JSON.stringify(rows[0], null, 2));
    }
    process.exit(0);
  } catch (err) {
    console.error("Error querying DB:", err.message || err);
    process.exit(2);
  }
})();
