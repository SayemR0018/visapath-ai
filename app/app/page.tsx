import { Suspense } from "react";
import { Workspace } from "@/components/Workspace";

export default function AppPage() {
  return (
    <Suspense fallback={<p>Loading cases…</p>}>
      <Workspace />
    </Suspense>
  );
}
