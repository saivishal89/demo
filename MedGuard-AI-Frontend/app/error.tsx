"use client";

import { TriangleAlert } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page py-20">
      <EmptyState icon={TriangleAlert} title="Something went wrong" description="The page hit an unexpected error. Try again, or go back to the home page.">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="secondary">Back to home</ButtonLink>
      </EmptyState>
    </div>
  );
}
