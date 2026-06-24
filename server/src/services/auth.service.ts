import jwt from "jsonwebtoken";
import { User, IUser } from "../models/user.model";
import { generateToken } from "../utils/generateToken";
import { generateRefreshToken } from "../utils/generateRefreshToken";
import type { HttpError } from "../types/index.d";

export interface SafeUser {
  _id: string;
  name: string;
  email: string;
  createdAt: Date;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: SafeUser;
}

interface RefreshTokenPayload {
  userId: string;
}

const toSafeUser = (user: IUser): SafeUser => ({
  _id: user._id.toString(),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

const createHttpError = (message: string, statusCode: number): HttpError => {
  const error = new Error(message) as HttpError;
  error.statusCode = statusCode;
  return error;
};

export const registerUser = async (
  name: string,
  email: string,
  password: string
): Promise<SafeUser> => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw createHttpError("User already exists with this email", 409);
  }

  const user = await User.create({ name, email, password });
  return toSafeUser(user);
};

export const loginUser = async (email: string, password: string): Promise<LoginResult> => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw createHttpError("Invalid email or password", 401);
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw createHttpError("Invalid email or password", 401);
  }

  const accessToken = generateToken(user._id.toString(), user.email);
  const refreshToken = generateRefreshToken(user._id.toString());

  user.refreshToken = refreshToken;
  await user.save();

  return {
    accessToken,
    refreshToken,
    user: toSafeUser(user),
  };
};

export const getProfile = async (userId: string): Promise<SafeUser> => {
  const user = await User.findById(userId);

  if (!user) {
    throw createHttpError("User not found", 404);
  }

  return toSafeUser(user);
};

export const refreshAccessToken = async (refreshToken: string): Promise<string> => {
  const secret = process.env.JWT_REFRESH_SECRET;

  if (!secret) {
    throw createHttpError("Server configuration error", 500);
  }

  let decoded: RefreshTokenPayload;

  try {
    decoded = jwt.verify(refreshToken, secret) as RefreshTokenPayload;
  } catch {
    throw createHttpError("Invalid or expired refresh token", 401);
  }

  const user = await User.findById(decoded.userId).select("+refreshToken");

  if (!user || user.refreshToken !== refreshToken) {
    throw createHttpError("Invalid refresh token", 401);
  }

  return generateToken(user._id.toString(), user.email);
};

export const logoutUser = async (userId: string): Promise<void> => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
};
