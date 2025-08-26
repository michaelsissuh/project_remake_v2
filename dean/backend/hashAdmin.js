import bcrypt from "bcryptjs";

const plainPassword = "CentralAdmin321";

bcrypt.hash(plainPassword, 10, (err, hash) => {
  if (err) {
    console.error("Error hashing password:", err);
  } else {
    console.log("Hashed password:", hash);
  }
});
