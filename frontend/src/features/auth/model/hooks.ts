import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userKeys } from "@/entities/user";
import { login, logout, register } from "../api/auth.api";

// On success the backend sets the cookie; we put the user straight into the "me" cache
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => queryClient.setQueryData(userKeys.me, user),
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: (user) => queryClient.setQueryData(userKeys.me, user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      // Drop every cached query from the previous user
      queryClient.clear();
      queryClient.setQueryData(userKeys.me, null);
    },
  });
}
