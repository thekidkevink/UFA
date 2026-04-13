import jwt from "jsonwebtoken";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@ufa.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const JWT_SECRET = process.env.JWT_SECRET || "ufa-demo-secret";

export const authenticateAdmin = (email, password) => {
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return null;
  }

  const admin = {
    id: "admin-1",
    email: ADMIN_EMAIL,
    name: "League Administrator",
    role: "Super Admin"
  };

  const token = jwt.sign(admin, JWT_SECRET, { expiresIn: "8h" });
  return { token, admin };
};

export const requireAuth = (request, response, next) => {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    response.status(401).json({ message: "Authentication required." });
    return;
  }

  try {
    const token = header.replace("Bearer ", "");
    request.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    response.status(401).json({ message: "Session expired or invalid." });
  }
};
