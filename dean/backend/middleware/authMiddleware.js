import jwt from "jsonwebtoken";

const authMiddleware = (role) => {
  return (req, res, next) => {
    let token = null;

    // 1. Check cookie
    if (req.cookies?.token) {
      token = req.cookies.token;
    }
    // 2. Check Authorization header: "Bearer <token>"
    else if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Unauthorized: No token" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (role && decoded.role !== role) {
        return res.status(403).json({ message: "Forbidden: Wrong role" });
      }
      req.user = decoded;
      next();
    } catch (err) {
      console.error("authMiddleware token verify error:", err);
      return res.status(401).json({ message: "Unauthorized: Invalid token" });
    }
  };
};

// Wrappers
export const protectStudent = authMiddleware("student");
export const protectAdmin = authMiddleware("admin");
export const protectHostel = authMiddleware("hostel");
export const protectVisitor = authMiddleware("visitor");
export default authMiddleware;
