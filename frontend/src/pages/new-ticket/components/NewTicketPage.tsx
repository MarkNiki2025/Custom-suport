import { Card, CardContent, CardHeader, CardTitle } from "@/components";
import { CreateTicketForm } from "./CreateTicketForm";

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
