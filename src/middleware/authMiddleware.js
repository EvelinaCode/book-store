import jwt from "jsonwebtoken";
import AppError from "../errors/AppError.js";
import { findUserById } from "../repositories/userRepository.js";

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) {
    return next(new AppError("Authentication required", 401));
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return next(new AppError("Invalid or expired token", 401));
  }

  const user = await findUserById(decoded.userId);

  if (!user || !user.isActive) {
    return next(new AppError("User is inactive or does not exist", 401));
  }

  req.user = {
    id: user.id,
    role: user.role,
  };

  return next();
}
