import { CreateTicketForm } from "@/features/create-ticket";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui";

export function NewTicketPage() {
  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Нове звернення</CardTitle>
      </CardHeader>
      <CardContent>
        <CreateTicketForm />
      </CardContent>
    </Card>
  );
}
