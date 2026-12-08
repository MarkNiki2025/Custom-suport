import { Suspense } from "react";
import { TicketDetailsPage } from "@/pages/ticket-details";
import { PageLoader } from "@/shared/ui";

// TicketDetailsPage reads the id with useParams(); with cacheComponents enabled
// that hook must be inside a Suspense boundary
export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <TicketDetailsPage />
    </Suspense>
  );
}
