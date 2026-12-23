import mqtt from "mqtt";
import { env } from "./env.js";
import { processTelemetry } from "../services/telemetry.service.js";
import { processActuatorFeedback } from "../services/actuator.service.js";

export const mqttClient = mqtt.connect(env.mqtt.brokerUrl, {
    clientId: env.mqtt.clientId,
    clean: true,
    reconnectPeriod: 1000,
    connectTimeout: 10000,
    keepalive: 30,
    manualConnect: true,
});

export function initializeMqtt() {
    mqttClient.on("connect", () => {
        console.log("MQTT broker connected");
        console.log("Broker:", env.mqtt.brokerUrl);
        console.log("Client ID:", env.mqtt.clientId);

        mqttClient.subscribe(env.mqtt.subscribeTopic, { qos: 1 }, (error) => {
            if (error) {
                console.error("Subscription failed:", error.message);
                return;
            }

            console.log("Subscribed to:", env.mqtt.subscribeTopic);
        });
    });

    mqttClient.on("message", async (topic, message) => {
        try {
            const parts = topic.split("/");

            // Validate topic structure
            if (parts.length !== 4 || parts[0] !== "factory" || parts[1] === "" || parts[2] === "") {
                console.warn("Invalid MQTT topic:", topic);
                return;
            }

            const messageType = parts[3];

            // Ignore actuator commands
            if (messageType === "command") {
                return;
            }

            // Parse JSON payload
            const payload = JSON.parse(message.toString());

            // Route incoming messages
            switch (messageType) {
                case "telemetry":
                    await processTelemetry(topic, payload);
                    break;

                case "actuator":
                    await processActuatorFeedback(topic, payload);
                    break;

                case "status":
                    // Device status processing is not implemented here yet
                    break;

                default:
                    console.warn("Unsupported MQTT topic:", topic);
            }
        } catch (error) {
            console.error("MQTT message processing failed:", error.message);
        }
    });

    mqttClient.on("error", (error) => {
        console.error("MQTT error:", error.message);
    });

    mqttClient.on("reconnect", () => {
        console.log("Reconnecting to MQTT broker...");
    });

    mqttClient.on("offline", () => {
        console.log("MQTT client is offline");
    });

    mqttClient.on("close", () => {
        console.log("MQTT connection closed");
    });

    mqttClient.connect();
}
