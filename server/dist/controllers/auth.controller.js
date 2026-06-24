"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshToken = exports.logout = exports.profile = exports.login = exports.register = void 0;
const auth_service_1 = require("../services/auth.service");
const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const setRefreshTokenCookie = (res, refreshToken) => {
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: REFRESH_COOKIE_MAX_AGE,
    });
};
const clearRefreshTokenCookie = (res) => {
    res.clearCookie(REFRESH_COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    });
};
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({ success: false, message: "Name, email, and password are required" });
            return;
        }
        const user = await (0, auth_service_1.registerUser)(name, email, password);
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: { user },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ success: false, message: "Email and password are required" });
            return;
        }
        const { accessToken, refreshToken, user } = await (0, auth_service_1.loginUser)(email, password);
        setRefreshTokenCookie(res, refreshToken);
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: { accessToken, user },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const profile = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            res.status(401).json({ success: false, message: "Not authorized" });
            return;
        }
        const user = await (0, auth_service_1.getProfile)(req.user.id);
        res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            data: { user },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.profile = profile;
const logout = async (req, res, next) => {
    try {
        if (req.user?.id) {
            await (0, auth_service_1.logoutUser)(req.user.id);
        }
        clearRefreshTokenCookie(res);
        res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.logout = logout;
const refreshToken = async (req, res, next) => {
    try {
        const token = req.cookies?.[REFRESH_COOKIE_NAME];
        if (!token) {
            res.status(401).json({ success: false, message: "Refresh token not found" });
            return;
        }
        const accessToken = await (0, auth_service_1.refreshAccessToken)(token);
        res.status(200).json({
            success: true,
            message: "Access token refreshed",
            data: { accessToken },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.refreshToken = refreshToken;
//# sourceMappingURL=auth.controller.js.map