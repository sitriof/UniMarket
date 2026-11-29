export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  status?: 'ACTIVE' | 'SUSPENDED' | 'INACTIVE';
  avatarUrl?: string | null;
  emailVerifiedAt?: string | null;
  createdAt?: string;
}

export interface AuthResponse {
  message?: string;
  data?: AuthUser;
  errors?: Record<string, string[]>;
}

export type AuthMode = 'login' | 'register';
