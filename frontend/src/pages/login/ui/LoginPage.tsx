import { LoginForm } from "@/features/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui";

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
