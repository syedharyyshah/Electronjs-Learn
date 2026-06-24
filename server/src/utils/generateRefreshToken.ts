import jwt from "jsonwebtoken";

interface RefreshTokenPayload {
  userId: string;
}

export const generateRefreshToken = (userId: string): string => {
  const secret = process.env.JWT_REFRESH_SECRET;

  if (!secret) {
    throw new Error("JWT_REFRESH_SECRET is not defined in environment variables");
  }

  const payload: RefreshTokenPayload = { userId };

  return jwt.sign(payload, secret, { expiresIn: "7d" });
};
