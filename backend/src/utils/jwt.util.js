import { ValidationError } from "./errorHandler.util.js";
import jwt from "jsonwebtoken";
const jwtSecret = process.env.JWT_SECRET;

export const generateToken = (params) => {
  if (!jwtSecret) {
    throw new Error("Missing jwt secret in generate token");
  }

  return jwt.sign(params, jwtSecret, { expiresIn: "7d" });
};

export const verifyToken = (token) => {
  if (!jwtSecret) {
    throw new ValidationError("Missing jwtSecret to verify token");
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);

    return decoded;
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ValidationError("This token is expired. login again");
    }

    if (error.name === "JsonWebTokenError") {
      throw new ValidationError("Invalid jwt-token. login again");
    }

    throw new ValidationError("Failed to verify jwt-token");
  }
};
