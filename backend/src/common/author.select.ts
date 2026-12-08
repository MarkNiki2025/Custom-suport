// Public author fields returned with tickets and messages (never the password hash)
export const authorSelect = {
  id: true,
  name: true,
  role: true,
} as const;
