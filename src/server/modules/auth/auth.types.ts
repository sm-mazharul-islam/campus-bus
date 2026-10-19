export interface RegisterUserDTO {
  name: string;
  email: string;
  password: string;
  role: string;
  studentId?: string;
  department?: string;
  batch?: string;
  phone?: string;
  busNumber?: string;
}

export interface AuthCredentialsDTO {
  email: string;
  password: string;
}

export interface AuthUserSessionDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  studentId?: string | null;
  department?: string | null;
  batch?: string | null;
  phone?: string | null;
  busNumber?: string | null;
  profileImage?: string | null;
}
