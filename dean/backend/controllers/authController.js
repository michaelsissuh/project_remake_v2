// authController.js
import jwt from "jsonwebtoken";

export const adminLogin = (req, res) => {
  const { username, password } = req.body;

  // TODO: validate admin credentials properly
  if (username !== "admin" || password !== "CentralAdmin321") {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Create JWT with admin role
  const token = jwt.sign(
    { username, role: "admin" }, // 👈 role set here
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  // Set token in cookie
  res.cookie("token", token, {
    httpOnly: true,
    secure: false, // true if https
    sameSite: "lax",
  });

  res.json({ username });
};
