import { prisma } from "@/server/db";

/**
 * SQL Data Access Layer for Student Boarding Logs.
 */
export class BoardingRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: BoardingRepository] Querying SELECT * FROM BoardingRecord ORDER BY timestamp DESC");
    return prisma.boardingRecord.findMany({
      orderBy: { timestamp: "desc" },
    });
  }

  async create(data: { studentId: string; studentName: string; busNumber: string }) {
    console.log(`🗄️ [SQL DB: BoardingRepository] Inserting BoardingRecord -> Student: '${data.studentName}' (${data.studentId}), Bus: '${data.busNumber}'`);
    return prisma.boardingRecord.create({
      data,
    });
  }

  async findByStudentId(studentId: string) {
    console.log(`🗄️ [SQL DB: BoardingRepository] Querying SELECT * FROM BoardingRecord WHERE studentId = '${studentId}'`);
    return prisma.boardingRecord.findMany({
      where: { studentId },
      orderBy: { timestamp: "desc" },
    });
  }
}

export const boardingRepository = new BoardingRepository();
