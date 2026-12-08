export type Role = "USER" | "SUPPORT";

// Same shape as PublicUser on the backend (no password hash)
export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
};
