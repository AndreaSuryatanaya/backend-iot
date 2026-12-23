import express from "express";
import cors from "cors";
import { env } from "./env.js";
import deviceRoutes from "../routes/device.routes.js";
import telemetryRoutes from "../routes/telemetry.routes.js";
import dashboardRoutes from "../routes/dashboard.routes.js";
import actuatorRoutes from "../routes/actuator.routes.js";

const app = express();

// Global middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use("/api/devices", deviceRoutes);
app.use("/api/telemetry", telemetryRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/actuators", actuatorRoutes);

// Root endpoint
app.get("/", (req, res) => {
    return res.status(200).json({
        message: "Machine Monitoring API",
        version: "1.0.0",
    });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        status: "healthy",
        application: env.app.name,
        environment: env.app.environment,
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});

// Initialize HTTP server
export function initializeServer() {
    return app.listen(env.server.port, env.server.host, () => {
        console.log(`HTTP server running at http://${env.server.host}:${env.server.port}`);
    });
}

export default app;
