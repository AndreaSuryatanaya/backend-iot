import { getDashboardSummary } from "../services/dashboard.service.js";

export async function getSummary(req, res) {
    try {
        const summary = await getDashboardSummary();

        return res.status(200).json({
            message: "Dashboard summary retrieved successfully",
            data: summary,
        });
    } catch (error) {
        console.error("Failed to retrieve dashboard summary:", error.message);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
