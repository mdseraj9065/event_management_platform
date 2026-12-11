import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";

export async function protect(req, res, next) {
  try {
    // Extract token from the Authorization header
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null;

    // Check whether the token exists
    if (!token) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    // Verify the JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the organization using the decoded ID
    const organization = await Organization.findById(decoded.id);

    // Check organization availability and account status
    if (!organization || !organization.isActive) {
      return res.status(401).json({
        message: "Account unavailable",
      });
    }

    // Attach the authenticated organization to the request
    req.organization = organization;

    // Proceed to the next middleware or controller
    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}
