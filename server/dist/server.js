"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const app_1 = __importDefault(require("./app"));
const db_1 = require("./config/db");
dotenv_1.default.config();
const PORT = process.env.PORT ?? "5000";
let server = null;
const startServer = async () => {
    try {
        await (0, db_1.connectDB)();
        server = app_1.default.listen(PORT, () => {
            console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV ?? "development"} mode`);
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Unknown startup error";
        console.error(`Failed to start server: ${message}`);
        process.exit(1);
    }
};
const gracefulShutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    if (!server) {
        process.exit(0);
        return;
    }
    server.close(() => {
        console.log("HTTP server closed");
        process.exit(0);
    });
    setTimeout(() => {
        console.error("Forced shutdown after timeout");
        process.exit(1);
    }, 10000);
};
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
void startServer();
//# sourceMappingURL=server.js.map