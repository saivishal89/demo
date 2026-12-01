import type { ReactNode } from "react";
import { Stepper } from "@/components/layout/Stepper";

export default function FlowLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Stepper />
      <div className="container-page py-8 sm:py-12">{children}</div>
    </>
  );
}
