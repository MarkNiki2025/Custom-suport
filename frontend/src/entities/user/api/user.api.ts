import { ApiError, http } from "@/shared/api";
import type { User } from "../model/types";

// Current user, or null when not logged in (401)
export async function getMe(): Promise<User | null> {
  try {
    return await http<User>("/auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
