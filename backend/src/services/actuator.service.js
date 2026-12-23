import { prisma } from "../config/database.js";

import { validateActuatorFeedback } from "../validators/actuator.validator.js";

export async function processActuatorFeedback(topic, payload) {
    const result = validateActuatorFeedback(payload);

    if (!result.success) {
        console.error("Actuator feedback validation failed");
        console.error(result.error.issues);

        return;
    }

    const parts = topic.split("/");

    const [namespace, lineId, deviceId, messageType] = parts;

    // Validate MQTT topic
    if (parts.length !== 4 || namespace !== "factory" || messageType !== "actuator" || !lineId || !deviceId) {
        console.error("Invalid actuator topic");
        return;
    }

    // Validate device identity
    if (result.data.device_id !== deviceId) {
        console.error("Actuator device ID mismatch");
        return;
    }

    const actuatorFeedback = {
        line_id: lineId,
        device_id: deviceId,
        actuator: result.data.actuator,
        state: result.data.state,
        reported_at: new Date(),
    };

    return await saveActuatorState(actuatorFeedback);
}

export async function saveActuatorState(feedback) {
    // Find the registered device
    const device = await prisma.device.findFirst({
        where: {
            device_code: feedback.device_id,
            production_line: {
                code: feedback.line_id,
            },
        },
    });

    if (!device) {
        console.error("Device not registered:", feedback.device_id);

        return null;
    }

    // Insert or update actuator state
    const actuator = await prisma.actuator.upsert({
        where: {
            device_id_name: {
                device_id: device.id,
                name: feedback.actuator,
            },
        },

        update: {
            state: feedback.state,
            reported_at: feedback.reported_at,
        },

        create: {
            device_id: device.id,
            name: feedback.actuator,
            state: feedback.state,
            reported_at: feedback.reported_at,
        },
    });

    console.log("Actuator state saved successfully");

    console.log({
        actuator_id: actuator.id,
        line_id: feedback.line_id,
        device_id: device.device_code,
        actuator: actuator.name,
        state: actuator.state,
        reported_at: actuator.reported_at,
    });

    return actuator;
}

function formatActuator(actuator) {
    return {
        id: actuator.id,
        line_id: actuator.device.production_line.code,
        device_id: actuator.device.device_code,
        device_name: actuator.device.name,
        device_status: actuator.device.status,
        actuator: actuator.name,
        state: actuator.state,
        reported_at: actuator.reported_at,
    };
}

export async function getAllActuators() {
    const actuators = await prisma.actuator.findMany({
        include: {
            device: {
                include: {
                    production_line: true,
                },
            },
        },
        orderBy: {
            id: "asc",
        },
    });

    return actuators.map(formatActuator);
}

export async function getActuatorsByDevice(lineId, deviceId) {
    const device = await prisma.device.findFirst({
        where: {
            device_code: deviceId,
            production_line: {
                code: lineId,
            },
        },
        include: {
            production_line: true,
            actuators: true,
        },
    });

    if (!device) {
        return null;
    }

    return device.actuators.map((actuator) =>
        formatActuator({
            ...actuator,
            device,
        }),
    );
}
