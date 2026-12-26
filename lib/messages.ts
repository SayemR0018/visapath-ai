import type { Case, Issue } from "./types";

export function draftMessages(file: Case, issues: Issue[]) {
  const open = issues.filter((issue) => issue.caseId === file.id && issue.status === "open");
  const short = open.find((issue) => /short by/i.test(issue.message));
  const statement = open.find((issue) => /days old/i.test(issue.message));
  const amount = short?.message.match(/([A-Z]{3}) (\d+)/);
  const days = statement?.message.match(/(\d+) days/);
  const currency = amount?.[1] ?? file.currency;
  const shortfall = amount?.[2] ?? "0";
  const dayCount = days?.[1] ?? "0";
  const first = file.applicant.split(" ")[0];

  const en = `Dear ${first}, your bank statement is too old for the planned date and the balance is ${currency} ${shortfall} short. Please send a new statement.`;
  const bn = `প্রিয় ${first}, আপনার ব্যাংক স্টেটমেন্ট পরিকল্পিত তারিখের জন্য পুরনো, এবং ব্যালেন্স ${currency} ${shortfall} কম। অনুগ্রহ করে নতুন স্টেটমেন্ট পাঠান। স্টেটমেন্ট ${dayCount} দিনের পুরনো হিসাব দেখাচ্ছে।`;

  return {
    en,
    bn,
    numbers: { currency, shortfall, dayCount },
    label: "Rules-based template" as const,
  };
}

export function sameNumbers(en: string, bn: string): boolean {
  const nums = (text: string) => (text.match(/\d+/g) ?? []).join(",");
  const enNums = nums(en);
  const bnNums = nums(bn);
  return enNums.split(",").every((n) => bnNums.includes(n));
}
