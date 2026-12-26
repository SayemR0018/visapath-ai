import { mkdirSync, writeFileSync } from "node:fs";
import type { Reporter, File } from "vitest";

export default class JsonReporter implements Reporter {
  onFinished(files?: File[]) {
    const results: Array<{ name: string; ok: boolean }> = [];
    const walk = (tasks: File["tasks"] | undefined) => {
      for (const task of tasks ?? []) {
        if (task.type === "suite") walk(task.tasks);
        if (task.type === "test") {
          results.push({ name: task.name, ok: task.result?.state === "pass" });
        }
      }
    };
    for (const file of files ?? []) walk(file.tasks);
    const passed = results.filter((item) => item.ok).length;
    const failed = results.length - passed;
    mkdirSync("public", { recursive: true });
    writeFileSync(
      "public/test-results.json",
      JSON.stringify({ passed, failed, total: results.length, results }, null, 2),
    );
  }
}
