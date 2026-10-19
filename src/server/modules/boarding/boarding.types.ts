export interface BoardingRecordDTO {
  id: string;
  studentId: string;
  studentName: string;
  busNumber: string;
  timestamp: Date;
}

export interface RecordBoardingDTO {
  studentId: string;
  busNumber: string;
}
