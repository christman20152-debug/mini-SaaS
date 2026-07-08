import jwt from "jsonwebtoken";
import { AppError } from "../utils/errors.js";

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return next(new AppError("Not authorized, no token", 401));

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Token expired, please refresh", 401));
    }
    next(new AppError("Not authorized, invalid token", 401));
  }
};

export default authMiddleware;
