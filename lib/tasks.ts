import { todayISO } from "./dates";
import { dateStatus } from "./calc";
import { runChecks } from "./checks";
import type { StoreData } from "./types";

export type TodayTask = {
  id: string;
  caseId: string;
  title: string;
  href: string;
  kind: "deadline" | "document" | "approval";
};

export function buildTodayTasks(store: StoreData, today = todayISO()): TodayTask[] {
  const tasks: TodayTask[] = [];
  for (const file of store.cases) {
    const status = dateStatus(file.plannedApplyDate, today);
    if (status === "Overdue" || file.plannedApplyDate === today) {
      tasks.push({
        id: `${file.id}-deadline`,
        caseId: file.id,
        title: `${file.id}: planned apply date ${file.plannedApplyDate} is ${status === "Overdue" ? "Overdue" : "today"}`,
        href: `/app/?case=${file.id}&tab=deadlines`,
        kind: "deadline",
      });
    }
    const issues = runChecks(file, store.evidence, store.settings, today);
    for (const issue of issues.filter((item) => /missing/i.test(item.message))) {
      tasks.push({
        id: `${file.id}-doc-${issue.ruleId}-${issue.message}`,
        caseId: file.id,
        title: `${file.id}: ${issue.message}`,
        href: `/app/?case=${file.id}&tab=evidence`,
        kind: "document",
      });
    }
    const pending = store.drafts.find(
      (draft) => draft.caseId === file.id && draft.kind === "worksheet" && draft.status === "draft",
    );
    if (pending) {
      tasks.push({
        id: `${file.id}-approval`,
        caseId: file.id,
        title: `${file.id}: worksheet waiting for approval`,
        href: `/admin/`,
        kind: "approval",
      });
    }
  }
  const done = new Set(store.doneTasks ?? []);
  return tasks.filter((task) => !done.has(task.id));
}
