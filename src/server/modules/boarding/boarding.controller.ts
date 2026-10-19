import { boardingService, BoardingService } from "./boarding.service";
import type { RecordBoardingDTO } from "./boarding.types";

/**
 * Controller for Student Boarding Check-in endpoints and Server Actions.
 */
export class BoardingController {
  constructor(private service: BoardingService = boardingService) {}

  async getAllRecords() {
    console.log("🎮 [Controller: BoardingController] Handling getAllRecords request");
    const result = await this.service.getAllRecords();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }

  async recordBoarding(dto: RecordBoardingDTO) {
    console.log(`🎮 [Controller: BoardingController] Handling recordBoarding(Student: '${dto.studentId}', Bus: '${dto.busNumber}')`);
    const result = await this.service.recordBoarding(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, record: result.data };
  }
}

export const boardingController = new BoardingController();
