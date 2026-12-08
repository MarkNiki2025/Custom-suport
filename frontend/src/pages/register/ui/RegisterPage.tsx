import { RegisterForm } from "@/features/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui";

export function RegisterPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Реєстрація</CardTitle>
      </CardHeader>
      <CardContent>
        <RegisterForm />
      </CardContent>
    </Card>
  );
}
