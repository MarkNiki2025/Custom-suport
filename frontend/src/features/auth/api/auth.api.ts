import type { User } from "@/entities/user";
import { http } from "@/shared/api";
import type { LoginDto, RegisterDto } from "../model/schemas";

export const login = (dto: LoginDto) =>
  http<User>("/auth/login", { method: "POST", body: JSON.stringify(dto) });

export const register = (dto: RegisterDto) =>
  http<User>("/auth/register", { method: "POST", body: JSON.stringify(dto) });

export const logout = () => http<void>("/auth/logout", { method: "POST" });
