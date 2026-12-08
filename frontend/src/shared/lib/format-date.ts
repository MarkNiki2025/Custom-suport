const dateTimeFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "medium",
  timeStyle: "short",
});

// ISO string from the API -> "8 груд. 2026 р., 11:04"
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}
