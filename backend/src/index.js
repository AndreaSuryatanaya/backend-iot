import { initializeServer } from "./config/server.js";
import { initializeMqtt } from "./config/mqtt.js";
import { initializeDatabase } from "./config/database.js";
import { startDeviceMonitor } from "./services/device-monitor.service.js";

async function bootstrap() {
    try {
        await initializeDatabase();

        initializeServer();
        initializeMqtt();
        startDeviceMonitor();
    } catch (error) {
        console.error("Application startup failed:", error.message);

        process.exit(1);
    }
}

bootstrap();
