// NextAuth Module Augmentations & Static Presets for CampusBus

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      studentId?: string | null;
      busNumber?: string | null;
      department?: string | null;
      batch?: string | null;
      phone?: string | null;
    };
  }

  interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    studentId?: string | null;
    busNumber?: string | null;
    department?: string | null;
    batch?: string | null;
    phone?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    studentId?: string | null;
    busNumber?: string | null;
    department?: string | null;
    batch?: string | null;
    phone?: string | null;
  }
}

export const mockUsers = [
  {
    id: "admin-id",
    email: "admin@campusbus.com",
    password: "admin123",
    name: "Professor Mahmudul Hasan",
    role: "ADMIN",
    studentId: "ADM-999",
    department: "Administration",
    phone: "+8801999999999",
  },
  {
    id: "driver-1-id",
    email: "driver1@campusbus.com",
    password: "driver123",
    name: "Abul Kalam",
    role: "DRIVER",
    studentId: "D-101",
    department: "Transport Section",
    busNumber: "Bus 12",
    phone: "+8801711111111",
  },
  {
    id: "driver-2-id",
    email: "driver2@campusbus.com",
    password: "driver123",
    name: "Mofizur Rahman",
    role: "DRIVER",
    studentId: "D-102",
    department: "Transport Section",
    busNumber: "Bus 07",
    phone: "+8801822222222",
  },
  {
    id: "driver-3-id",
    email: "driver3@campusbus.com",
    password: "driver123",
    name: "Solaiman Khan",
    role: "DRIVER",
    studentId: "D-103",
    department: "Transport Section",
    busNumber: "Bus 99",
    phone: "+8801933333333",
  },
  {
    id: "student-1-id",
    email: "student@campusbus.com",
    password: "student123",
    name: "Sadia Islam",
    role: "STUDENT",
    studentId: "112233445566",
    department: "CSE",
    batch: "11th",
    busNumber: "Bus 12",
    phone: "+8801733333333",
  },
  {
    id: "student-2-id",
    email: "rahim@campusbus.com",
    password: "student123",
    name: "Rahim Ahmed",
    role: "STUDENT",
    studentId: "223344556677",
    department: "BBA",
    batch: "12th",
    busNumber: "Bus 07",
    phone: "+8801844444444",
  },
];
