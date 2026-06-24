"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const protect = (req, res, next) => {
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
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        const user = {
            id: decoded.userId,
            email: decoded.email,
            name: "",
        };
        req.user = user;
        next();
    }
    catch {
        res.status(401).json({ success: false, message: "Not authorized, token invalid or expired" });
    }
};
exports.protect = protect;
//# sourceMappingURL=auth.middleware.js.map