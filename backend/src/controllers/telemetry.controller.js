import { getTelemetryHistory } from "../services/telemetry.service.js";

import { validateTelemetryQuery } from "../validators/telemetry-query.validator.js";

export async function getHistory(req, res) {
    try {
        const result = validateTelemetryQuery(req.query);

        if (!result.success) {
            return res.status(400).json({
                message: "Invalid query parameters",
                errors: result.error.issues,
            });
        }

        const telemetry = await getTelemetryHistory(result.data);

        return res.status(200).json({
            message: "Telemetry history retrieved successfully",
            data: telemetry.data,
            pagination: telemetry.pagination,
        });
    } catch (error) {
        console.error("Failed to retrieve telemetry history:", error.message);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
