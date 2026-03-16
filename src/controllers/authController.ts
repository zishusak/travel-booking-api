import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { ApiResponse, JwtPayload } from "../types";

// In production this would query your DB — keeping it simple for demo clarity
const MOCK_USERS = [
  {
    id: "u-001",
    email: "admin@travelapp.com",
    password: bcrypt.hashSync("Admin@123", 10),
    role: "admin" as const,
  },
  {
    id: "u-002",
    email: "agent@travelapp.com",
    password: bcrypt.hashSync("Agent@123", 10),
    role: "agent" as const,
  },
  {
    id: "u-003",
    email: "customer@travelapp.com",
    password: bcrypt.hashSync("Customer@123", 10),
    role: "customer" as const,
  },
];

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Email and password required",
    };
    return res.status(400).json(response);
  }

  const user = MOCK_USERS.find((u) => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Invalid credentials",
    };
    return res.status(401).json(response);
  }

  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET || "secret", {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  } as jwt.SignOptions);

  const response: ApiResponse<{ token: string; role: string }> = {
    success: true,
    data: { token, role: user.role },
  };

  return res.json(response);
};

export const me = (req: Request, res: Response) => {
  const response: ApiResponse<JwtPayload> = {
    success: true,
    data: req.user,
  };
  return res.json(response);
};
