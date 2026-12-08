import { Card, CardContent, CardHeader, CardTitle } from "@/components";
import { LoginForm } from "./LoginForm";

export function LoginPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Вхід</CardTitle>
      </CardHeader>
      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
