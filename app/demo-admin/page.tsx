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
        className="btn btn-primary"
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
