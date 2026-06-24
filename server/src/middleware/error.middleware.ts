import { NextFunction, Request, Response } from "express";
import { Error as MongooseError } from "mongoose";
import jwt from "jsonwebtoken";
import type { HttpError } from "../types/index.d";

export const errorHandler = (
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = err.statusCode ?? 500;
  let message = err.message || "Internal server error";

  if (err instanceof MongooseError.ValidationError) {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join(", ");
  } else if (isDuplicateKeyError(err)) {
    statusCode = 409;
    message = "Email already exists";
  } else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    message = "Invalid token";
  } else if (err instanceof jwt.TokenExpiredError) {
    statusCode = 401;
    message = "Token expired";
  }

  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "Internal server error";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

function isDuplicateKeyError(err: HttpError): boolean {
  return typeof err === "object" && err !== null && "code" in err && (err as { code: number }).code === 11000;
}
