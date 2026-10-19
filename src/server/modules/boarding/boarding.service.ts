import { boardingRepository, BoardingRepository } from "./boarding.repository";
import { usersRepository, UsersRepository } from "../users/users.repository";
import type { BoardingRecordDTO, RecordBoardingDTO } from "./boarding.types";
import { ok, fail, ServiceResult } from "@/server/common";

/**
 * Business Logic Service for Student Bus Boarding Check-ins.
 */
export class BoardingService {
  constructor(
    private repo: BoardingRepository = boardingRepository,
    private userRepo: UsersRepository = usersRepository
  ) {}

  async getAllRecords(): Promise<ServiceResult<BoardingRecordDTO[]>> {
    console.log("⚙️ [Service: BoardingService] Fetching all boarding logs...");
    try {
      const records = await this.repo.findAll();
      console.log(`⚙️ [Service: BoardingService] Successfully fetched ${records.length} boarding records.`);
      return ok(records);
    } catch (err: any) {
      console.error("❌ [Service: BoardingService] Error in getAllRecords:", err.message);
      return fail(`Failed to fetch boarding records: ${err.message}`, 500);
    }
  }

  async recordBoarding(dto: RecordBoardingDTO): Promise<ServiceResult<BoardingRecordDTO>> {
    const { studentId, busNumber } = dto;
    console.log(`⚙️ [Service: BoardingService] Verifying student ID '${studentId}' for boarding '${busNumber}'`);

    if (!studentId || !studentId.trim()) {
      return fail("Student ID is required", 400);
    }
    if (!busNumber || !busNumber.trim()) {
      return fail("Bus number is required", 400);
    }

    try {
      // Validate student existence dynamically in SQL database
      const student = await this.userRepo.findByStudentId(studentId.trim());
      if (!student) {
        console.warn(`⚠️ [Service: BoardingService] Student ID not found: ${studentId}`);
        return fail("Student not found with this Student ID.", 404, "NOT_FOUND");
      }

      console.log(`⚙️ [Service: BoardingService] Student verified: '${student.name}'. Saving boarding pass record.`);
      const record = await this.repo.create({
        studentId: studentId.trim(),
        studentName: student.name,
        busNumber: busNumber.trim(),
      });

      return ok(record, 201);
    } catch (err: any) {
      console.error("❌ [Service: BoardingService] Error in recordBoarding:", err.message);
      return fail(`Failed to record student boarding: ${err.message}`, 500);
    }
  }
}

export const boardingService = new BoardingService();
