"use client";

import { useRouter } from "next/navigation";
import { PageTitle } from "@/components/PageTitle";
import { useStore } from "@/components/StoreProvider";

export default function DemoAdminPage() {
  const router = useRouter();
  const { startDemo, log } = useStore();
  return (
    <main>
      <PageTitle title="Admin demo">One click enters as Kamal Uddin and opens Admin. No login.</PageTitle>
      <button
        type="button"
        className="border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-white"
        onClick={() => {
          startDemo("admin", "Kamal Uddin");
          void log("demo-start", "admin", "Admin demo entered");
          router.push("/admin/");
        }}
      >
        Start admin demo
      </button>
    </main>
  );
}
