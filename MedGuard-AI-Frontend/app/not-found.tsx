import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <div className="container-page py-20">
      <EmptyState icon={SearchX} title="Page not found" description="The page you are looking for does not exist or has moved.">
        <ButtonLink href="/">Back to home</ButtonLink>
      </EmptyState>
    </div>
  );
}
