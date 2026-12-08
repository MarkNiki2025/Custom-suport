import { useQuery } from "@tanstack/react-query";
import { getMe } from "./user.api";

export const userKeys = {
  me: ["user", "me"] as const,
};

export function useMeQuery() {
  return useQuery({
    queryKey: userKeys.me,
    queryFn: getMe,
    retry: false,
    staleTime: 5 * 60_000,
  });
}
