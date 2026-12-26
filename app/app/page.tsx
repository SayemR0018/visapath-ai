import { Suspense } from "react";
import { PageTitle } from "@/components/PageTitle";

function AppInner() {
  return (
    <main>
      <PageTitle title="Cases">Case list and case tabs.</PageTitle>
    </main>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={<p>Loading cases…</p>}>
      <AppInner />
    </Suspense>
  );
}
