import { z } from "zod";

const telemetryQuerySchema = z
    .object({
        search: z.string().trim().max(100).optional(),

        line_id: z.string().trim().min(1).max(50).optional(),

        device_id: z.string().trim().min(1).max(50).optional(),

        start_date: z.string().datetime({ offset: true }).optional(),

        end_date: z.string().datetime({ offset: true }).optional(),

        page: z.coerce.number().int().min(1).default(1),

        limit: z.coerce.number().int().min(1).max(100).default(20),

        sort: z.enum(["asc", "desc"]).default("desc"),
    })
    .refine(
        (data) => {
            if (!data.start_date || !data.end_date) {
                return true;
            }

            return new Date(data.start_date) <= new Date(data.end_date);
        },
        {
            message: "End date must be greater than or equal to start date",
            path: ["end_date"],
        },
    );

export function validateTelemetryQuery(query) {
    return telemetryQuerySchema.safeParse(query);
}
