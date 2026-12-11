import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1] : null;
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const organization = await Organization.findById(decoded.id);
    if (!organization || !organization.isActive) return res.status(401).json({ message: "Account unavailable" });
    req.organization = organization;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
