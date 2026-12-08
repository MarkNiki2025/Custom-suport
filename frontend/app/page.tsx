import { redirect } from "next/navigation";
import { routes } from "@/shared/config";

// "/" has no content of its own: send the user to the tickets list
export default function Home() {
  redirect(routes.tickets);
}
