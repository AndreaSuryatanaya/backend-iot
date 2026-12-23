import { prisma } from "../config/database.js";
import { validateTelemetry } from "../validators/telemetry.validator.js";

export async function processTelemetry(topic, payload) {
    // Validate telemetry payload
    const result = validateTelemetry(payload);

    if (!result.success) {
        console.error("Telemetry validation failed");
        console.error(result.error.issues);
        return;
    }

    // Extract identifiers from MQTT topic
    const [, lineId, deviceId] = topic.split("/");

    // Validate device identity
    if (result.data.device_id !== deviceId) {
        console.error("Device ID mismatch");
        return;
    }

    // Prepare telemetry data
    const telemetry = {
        line_id: lineId,
        device_id: deviceId,
        temperature: result.data.temperature,
        humidity: result.data.humidity,
        recorded_at: new Date(),
    };

    // Save telemetry to database
    await saveTelemetry(telemetry);
}

// Save data to database
export async function saveTelemetry(telemetry) {
    // Find registered device
    const device = await prisma.device.findFirst({
        where: {
            device_code: telemetry.device_id,
            production_line: {
                code: telemetry.line_id,
            },
        },
    });

    if (!device) {
        console.error("Device not registered:", telemetry.device_id);
        return;
    }

    // Save telemetry and update device status
    const [telemetryLog, updatedDevice] = await prisma.$transaction([
        prisma.telemetryLog.create({
            data: {
                device_id: device.id,
                temperature: telemetry.temperature,
                humidity: telemetry.humidity,
                recorded_at: telemetry.recorded_at,
            },
        }),

        prisma.device.update({
            where: {
                id: device.id,
            },
            data: {
                status: "ONLINE",
                last_seen_at: telemetry.recorded_at,
            },
        }),
    ]);

    console.log("Telemetry saved successfully");

    console.log({
        telemetry_id: telemetryLog.id,
        line_id: telemetry.line_id,
        device_id: updatedDevice.device_code,
        temperature: telemetryLog.temperature,
        humidity: telemetryLog.humidity,
        status: updatedDevice.status,
        recorded_at: telemetryLog.recorded_at,
    });

    return telemetryLog;
}

export async function getTelemetryHistory(filters) {
    const { search, line_id, device_id, start_date, end_date, page, limit, sort } = filters;

    const where = {};

    // Device filters
    if (search || line_id || device_id) {
        where.device = {};

        if (search) {
            where.device.OR = [
                {
                    name: {
                        contains: search,
                    },
                },
                {
                    device_code: {
                        contains: search,
                    },
                },
            ];
        }

        if (device_id) {
            where.device.device_code = device_id;
        }

        if (line_id) {
            where.device.production_line = {
                code: line_id,
            };
        }
    }

    // Date range filters
    if (start_date || end_date) {
        where.recorded_at = {};

        if (start_date) {
            where.recorded_at.gte = new Date(start_date);
        }

        if (end_date) {
            where.recorded_at.lte = new Date(end_date);
        }
    }

    // Pagination offset
    const skip = (page - 1) * limit;

    // Execute database queries
    const [telemetryLogs, total] = await prisma.$transaction([
        prisma.telemetryLog.findMany({
            where,
            include: {
                device: {
                    include: {
                        production_line: true,
                    },
                },
            },
            orderBy: [{ recorded_at: sort }, { id: sort }],
            skip,
            take: limit,
        }),

        prisma.telemetryLog.count({
            where,
        }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
        data: telemetryLogs,
        pagination: {
            page,
            limit,
            total,
            total_pages: totalPages,
            has_next_page: page < totalPages,
            has_previous_page: page > 1,
        },
    };
}
