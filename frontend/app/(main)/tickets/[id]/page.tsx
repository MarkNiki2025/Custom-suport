import { Suspense } from "react";
import { TicketDetailsPage } from "@/pages/ticket-details";
import { PageLoader } from "@/components";

// TicketDetailsPage reads the id with useParams(); with cacheComponents enabled
// that hook must be inside a Suspense boundary
export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <TicketDetailsPage />
    </Suspense>
  );
}
