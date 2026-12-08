// Global components used in 2+ places. Import as: import { Button, PageLoader } from "@/components"
// After `npx shadcn add <name>` add the new component's export here
export { Button, buttonVariants } from "./ui/button";
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "./ui/field";
export { Input } from "./ui/input";
export { Label } from "./ui/label";
export { NativeSelect } from "./ui/native-select";
export { Separator } from "./ui/separator";
export { Textarea } from "./ui/textarea";

export { PageLoader } from "./PageLoader";
export { RequireAuth } from "./RequireAuth";
export { TicketStatusBadge } from "./TicketStatusBadge";
