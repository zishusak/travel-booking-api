import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JwtPayload, ApiResponse } from "../types";

// Extend Express Request to carry decoded JWT
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Authorization token required",
    };
    return res.status(401).json(response);
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret"
    ) as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    const response: ApiResponse<null> = {
      success: false,
      error: "Invalid or expired token",
    };
    return res.status(401).json(response);
  }
};

// RBAC middleware — roles allowed to access the route
export const authorize = (...roles: JwtPayload["role"][]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const response: ApiResponse<null> = {
        success: false,
        error: "Insufficient permissions",
      };
      return res.status(403).json(response);
    }
    next();
  };
};
