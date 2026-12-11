
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  roles: string[];
  refreshTokenHash: string | null;
}
