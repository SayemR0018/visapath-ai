import type { Case, Method } from "./types";

export type Question = {
  id: string;
  topic: string;
  en: string;
  bn: string;
};

export const QUESTIONS: Question[] = [
  { id: "course", topic: "course", en: "What course will you study?", bn: "আপনি কোন কোর্সে পড়বেন?" },
  { id: "university", topic: "university", en: "Which university or college will you attend?", bn: "আপনি কোন বিশ্ববিদ্যালয় বা কলেজে পড়বেন?" },
  { id: "funding", topic: "funding", en: "Who is paying for your studies?", bn: "আপনার পড়ার খরচ কে দিচ্ছেন?" },
  { id: "cost", topic: "cost", en: "What is the tuition and living cost on your file?", bn: "আপনার ফাইলে টিউশন ও থাকার খরচ কত?" },
  { id: "career", topic: "career", en: "How does this course fit your career plan?", bn: "এই কোর্স আপনার ক্যারিয়ার পরিকল্পনার সঙ্গে কীভাবে মেলে?" },
  { id: "accommodation", topic: "accommodation", en: "Where will you live during the course?", bn: "কোর্স চলাকালে আপনি কোথায় থাকবেন?" },
  { id: "history", topic: "study history", en: "What is your study history?", bn: "আপনার আগের পড়াশোনার ইতিহাস কী?" },
  { id: "country", topic: "why this country", en: "Why this country?", bn: "কেন এই দেশ?" },
];

const RELATION_WORDS: Record<string, string[]> = {
  father: ["father", "dad", "baba", "বাবা"],
  mother: ["mother", "mom", "ma", "মা"],
  uncle: ["uncle", "chacha", "mama", "চাচা", "মামা"],
  aunt: ["aunt", "khala", "ফুপু", "খালা"],
};

export function looksBangla(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

export function keywordRelevance(question: Question, answer: string): number {
  const a = answer.toLowerCase();
  if (!a.trim()) return 0;
  if (question.id === "funding") {
    if (/(pay|paying|father|mother|uncle|sponsor|bank|business|বাবা|মা|চাচা)/i.test(answer)) return 0.86;
    return 0.12;
  }
  const tokens = question.en.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const hits = tokens.filter((token) => a.includes(token)).length;
  if (hits > 0) return 0.7;
  if (a.split(/\s+/).length >= 4) return 0.55;
  return 0.2;
}

export function scoreAnswer(file: Case, question: Question, answer: string, relevance: number) {
  const flags: string[] = [];
  const relevancePart = Math.round(Math.min(1, Math.max(0, relevance)) * 50);
  let specifics = 0;
  const lower = answer.toLowerCase();
  if (lower.includes(file.course.toLowerCase().split(" ")[0] ?? "")) specifics += 10;
  if (lower.includes(file.city.toLowerCase())) specifics += 10;
  if (/\d/.test(answer)) specifics += 10;
  if (lower.includes(file.sponsorRelation.toLowerCase()) || lower.includes(file.sponsorName.toLowerCase())) specifics += 10;
  specifics = Math.min(30, specifics);

  let conflictPart = 20;
  if (question.id === "funding") {
    const said = Object.entries(RELATION_WORDS).find(([, words]) => words.some((word) => lower.includes(word)));
    if (said && said[0] !== file.sponsorRelation.toLowerCase()) {
      conflictPart = 0;
      flags.push(
        `Your file says ${file.sponsorRelation}. Which is correct? Fix the file or your answer so it is true.`,
      );
    }
    if (/father pays/i.test(answer) && file.sponsorRelation.toLowerCase() === "uncle") {
      if (!flags.length) {
        conflictPart = 0;
        flags.push("Your file says uncle. Which is correct? Fix the file or your answer so it is true.");
      }
    }
  }
  if (relevance < 0.35) {
    flags.push("Low relevance. Ask the question again. Do not write a model answer.");
  }
  const score = relevancePart + specifics + conflictPart;
  return { score, relevancePart, specifics, conflictPart, flags };
}

export function interviewMethod(answer: string, aiReady: boolean): Method {
  if (looksBangla(answer) || !aiReady) return "Rules-based";
  return "On-device AI";
}
