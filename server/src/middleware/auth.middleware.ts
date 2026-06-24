import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthUser } from "../types/index.d";

interface AccessTokenPayload {
  userId: string;
  email: string;
}

export const protect = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ success: false, message: "Not authorized, no token provided" });
      return;
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({ success: false, message: "Not authorized, invalid token format" });
      return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      res.status(500).json({ success: false, message: "Server configuration error" });
      return;
    }

    const decoded = jwt.verify(token, secret) as AccessTokenPayload;

    const user: AuthUser = {
      id: decoded.userId,
      email: decoded.email,
      name: "",
    };

    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Not authorized, token invalid or expired" });
  }
};
