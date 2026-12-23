import { z } from "zod";

const telemetrySchema = z.object({
    device_id: z.string().min(1),
    temperature: z.number().min(0).max(50),
    humidity: z.number().min(0).max(100),
});

export function validateTelemetry(payload) {
    return telemetrySchema.safeParse(payload);
}
