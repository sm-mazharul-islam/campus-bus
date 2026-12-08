import { query } from "@/lib/db";
import type { BoardingRecordDTO } from "./boarding.types";

/**
 * SQL Data Access Layer for Student Boarding Logs (PostgreSQL Raw SQL via `pg`).
 */
export class BoardingRepository {
  async findAll(): Promise<BoardingRecordDTO[]> {
    console.log("🗄️ [SQL DB: BoardingRepository] Querying SELECT * FROM \"BoardingRecord\" ORDER BY \"timestamp\" DESC");
    // SELECT Operation: Retrieve all student boarding logs ordered newest-first.
    const result = await query<BoardingRecordDTO>(`SELECT * FROM "BoardingRecord" ORDER BY "timestamp" DESC`);
    return result.rows;
  }

  async create(data: { studentId: string; studentName: string; busNumber: string }): Promise<BoardingRecordDTO> {
    console.log(
      `🗄️ [SQL DB: BoardingRepository] Inserting BoardingRecord -> Student: '${data.studentName}' (${data.studentId}), Bus: '${data.busNumber}'`
    );
    // INSERT Operation: Logs a student boarding check-in event and returns the created row.
    const result = await query<BoardingRecordDTO>(
      `
      INSERT INTO "BoardingRecord" ("id", "studentId", "studentName", "busNumber")
      VALUES (gen_random_uuid()::text, $1, $2, $3)
      RETURNING *
      `,
      [data.studentId, data.studentName, data.busNumber]
    );
    return result.rows[0];
  }

  async findByStudentId(studentId: string): Promise<BoardingRecordDTO[]> {
    console.log(`🗄️ [SQL DB: BoardingRepository] Querying SELECT * FROM "BoardingRecord" WHERE "studentId" = $1`);
    // SELECT Operation: Retrieve boarding history for a specific student ID ordered newest-first.
    const result = await query<BoardingRecordDTO>(
      `SELECT * FROM "BoardingRecord" WHERE "studentId" = $1 ORDER BY "timestamp" DESC`,
      [studentId]
    );
    return result.rows;
  }
}

export const boardingRepository = new BoardingRepository();
