import { driverActivityService, DriverActivityService } from "./driver-activity.service";
import type { RecordDriverActivityDTO } from "./driver-activity.types";

/**
 * Controller for Driver Activity endpoints and Server Actions.
 */
export class DriverActivityController {
  constructor(private service: DriverActivityService = driverActivityService) {}

  async getAllActivities() {
    console.log("🎮 [Controller: DriverActivityController] Handling getAllActivities request");
    const result = await this.service.getAllActivities();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }

  async recordActivity(dto: RecordDriverActivityDTO) {
    console.log(`🎮 [Controller: DriverActivityController] Handling recordActivity for '${dto.driverName}'`);
    const result = await this.service.recordActivity(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, activity: result.data };
  }
}

export const driverActivityController = new DriverActivityController();
