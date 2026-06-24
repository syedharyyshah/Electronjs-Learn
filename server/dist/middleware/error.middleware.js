"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const mongoose_1 = require("mongoose");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errorHandler = (err, _req, res, _next) => {
    let statusCode = err.statusCode ?? 500;
    let message = err.message || "Internal server error";
    if (err instanceof mongoose_1.Error.ValidationError) {
        statusCode = 400;
        const messages = Object.values(err.errors).map((e) => e.message);
        message = messages.join(", ");
    }
    else if (isDuplicateKeyError(err)) {
        statusCode = 409;
        message = "Email already exists";
    }
    else if (err instanceof jsonwebtoken_1.default.JsonWebTokenError) {
        statusCode = 401;
        message = "Invalid token";
    }
    else if (err instanceof jsonwebtoken_1.default.TokenExpiredError) {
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
exports.errorHandler = errorHandler;
function isDuplicateKeyError(err) {
    return typeof err === "object" && err !== null && "code" in err && err.code === 11000;
}
//# sourceMappingURL=error.middleware.js.map