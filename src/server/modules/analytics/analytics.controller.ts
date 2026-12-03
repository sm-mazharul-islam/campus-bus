import { analyticsService, AnalyticsService } from "./analytics.service";
import type { AnalyticsReportDTO } from "./analytics.types";

/**
 * Controller for the admin analytics/report endpoint.
 */
export class AnalyticsController {
  constructor(private service: AnalyticsService = analyticsService) {}

  async getReport(): Promise<AnalyticsReportDTO> {
    console.log("🎮 [Controller: AnalyticsController] Handling admin analytics report request");
    const result = await this.service.getReport();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }
}

export const analyticsController = new AnalyticsController();
