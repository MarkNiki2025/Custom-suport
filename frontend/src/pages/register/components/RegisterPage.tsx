import { Card, CardContent, CardHeader, CardTitle } from "@/components";
import { RegisterForm } from "./RegisterForm";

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
