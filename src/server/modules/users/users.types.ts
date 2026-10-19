export type UserRole = "STUDENT" | "DRIVER" | "ADMIN";

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  role: UserRole | string;
  studentId: string | null;
  department: string | null;
  batch: string | null;
  phone: string | null;
  busNumber: string | null;
  profileImage: string | null;
  createdAt: Date;
}

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  role: UserRole | string;
  studentId?: string | null;
  department?: string | null;
  batch?: string | null;
  phone?: string | null;
  busNumber?: string | null;
}

export interface UpdateUserRoleDTO {
  userId: string;
  role: UserRole | string;
}

export interface UpdateUserBusDTO {
  userId: string;
  busNumber: string | null;
}
