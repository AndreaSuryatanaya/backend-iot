import { z } from "zod";

const actuatorFeedbackSchema = z.object({
    device_id: z.string().trim().min(1).max(50),

    actuator: z.enum(["led"]),

    state: z.enum(["ON", "OFF"]),
});

export function validateActuatorFeedback(payload) {
    return actuatorFeedbackSchema.safeParse(payload);
}
