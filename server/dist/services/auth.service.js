"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logoutUser = exports.refreshAccessToken = exports.getProfile = exports.loginUser = exports.registerUser = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = require("../models/user.model");
const generateToken_1 = require("../utils/generateToken");
const generateRefreshToken_1 = require("../utils/generateRefreshToken");
const toSafeUser = (user) => ({
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
});
const createHttpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};
const registerUser = async (name, email, password) => {
    const existingUser = await user_model_1.User.findOne({ email });
    if (existingUser) {
        throw createHttpError("User already exists with this email", 409);
    }
    const user = await user_model_1.User.create({ name, email, password });
    return toSafeUser(user);
};
exports.registerUser = registerUser;
const loginUser = async (email, password) => {
    const user = await user_model_1.User.findOne({ email }).select("+password");
    if (!user) {
        throw createHttpError("Invalid email or password", 401);
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw createHttpError("Invalid email or password", 401);
    }
    const accessToken = (0, generateToken_1.generateToken)(user._id.toString(), user.email);
    const refreshToken = (0, generateRefreshToken_1.generateRefreshToken)(user._id.toString());
    user.refreshToken = refreshToken;
    await user.save();
    return {
        accessToken,
        refreshToken,
        user: toSafeUser(user),
    };
};
exports.loginUser = loginUser;
const getProfile = async (userId) => {
    const user = await user_model_1.User.findById(userId);
    if (!user) {
        throw createHttpError("User not found", 404);
    }
    return toSafeUser(user);
};
exports.getProfile = getProfile;
const refreshAccessToken = async (refreshToken) => {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
        throw createHttpError("Server configuration error", 500);
    }
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(refreshToken, secret);
    }
    catch {
        throw createHttpError("Invalid or expired refresh token", 401);
    }
    const user = await user_model_1.User.findById(decoded.userId).select("+refreshToken");
    if (!user || user.refreshToken !== refreshToken) {
        throw createHttpError("Invalid refresh token", 401);
    }
    return (0, generateToken_1.generateToken)(user._id.toString(), user.email);
};
exports.refreshAccessToken = refreshAccessToken;
const logoutUser = async (userId) => {
    await user_model_1.User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
};
exports.logoutUser = logoutUser;
//# sourceMappingURL=auth.service.js.map