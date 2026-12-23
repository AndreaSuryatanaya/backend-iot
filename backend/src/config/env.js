import dotenv from "dotenv";

dotenv.config();

export const env = {
    app: {
        name: process.env.APP_NAME || "MachineMonitoring",
        environment: process.env.NODE_ENV || "development",
    },

    server: {
        host: process.env.HOST || "127.0.0.1",
        port: Number(process.env.PORT || 3000),
    },

    mqtt: {
        brokerUrl: process.env.MQTT_BROKER_URL,
        clientId: process.env.MQTT_CLIENT_ID,
        subscribeTopic: process.env.MQTT_SUBSCRIBE_TOPIC,
    },

    device: {
        timeoutMs: Number(process.env.DEVICE_TIMEOUT_MS || 15000),
        monitorIntervalMs: Number(process.env.DEVICE_MONITOR_INTERVAL_MS || 5000),
    },
};
