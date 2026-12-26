export type Passage = {
  id: string;
  text: string;
  sourceUrl: string;
  keywords: string[];
};

export const KNOWLEDGE: Passage[] = [
  {
    id: "k1",
    text: "UK Student visa fee outside the UK is GBP 558. You can apply up to 6 months before the course starts. Decisions usually take 3 weeks.",
    sourceUrl: "https://www.gov.uk/student-visa",
    keywords: ["fee", "558", "apply", "course", "decision"],
  },
  {
    id: "k2",
    text: "UK living costs are GBP 1,570 a month in London and GBP 1,203 elsewhere, for up to 9 months.",
    sourceUrl: "https://www.gov.uk/student-visa/money",
    keywords: ["living", "london", "1570", "1203", "funds"],
  },
  {
    id: "k3",
    text: "UK maintenance money must be held for 28 days in a row. That 28-day period must end within 31 days of the application date.",
    sourceUrl: "https://www.gov.uk/student-visa/money",
    keywords: ["28", "31", "statement", "bank", "held"],
  },
  {
    id: "k4",
    text: "A UK student must apply within 6 months of receiving the CAS.",
    sourceUrl: "https://www.gov.uk/student-visa/course",
    keywords: ["cas", "6 months", "course"],
  },
  {
    id: "k5",
    text: "UK Student visa always needs a passport and CAS. Some courses need ATAS. Applicants under 18 need parental consent, proof of relationship, and a birth certificate.",
    sourceUrl: "https://www.gov.uk/student-visa/documents-you-must-provide",
    keywords: ["passport", "cas", "atas", "under 18", "consent", "birth"],
  },
  {
    id: "k6",
    text: "Bangladesh is on the UK TB test list, so a TB certificate is required.",
    sourceUrl: "https://www.gov.uk/tb-test-visa",
    keywords: ["tb", "bangladesh", "certificate"],
  },
  {
    id: "k7",
    text: "UK student healthcare surcharge is GBP 776 per year. Up to 6 months from outside the UK costs 0. Over 6 and under 12 months costs a full year. Up to 6 extra months beyond whole years adds half a year.",
    sourceUrl: "https://www.gov.uk/healthcare-immigration-application/how-much-pay",
    keywords: ["surcharge", "776", "healthcare", "ihs"],
  },
  {
    id: "k8",
    text: "From 1 September 2026, Canada study permit living funds for one person outside Quebec are CAD 23,448, excluding tuition and transport.",
    sourceUrl:
      "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html",
    keywords: ["canada", "23448", "living", "funds", "quebec"],
  },
  {
    id: "k9",
    text: "Canada study permit always needs a letter of acceptance, identity documents, and proof of funds. A provincial attestation letter is needed in most cases. Quebec needs a CAQ. A letter of explanation is recommended.",
    sourceUrl:
      "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html",
    keywords: ["canada", "acceptance", "attestation", "caq", "explanation"],
  },
  {
    id: "k10",
    text: "VisaPath compares the lowest balance in the 28-day window with the calculated need. A one-day dip below the need fails the funds check.",
    sourceUrl: "https://www.gov.uk/student-visa/money",
    keywords: ["lowest", "balance", "dip", "funds"],
  },
  {
    id: "k11",
    text: "Name differences such as Akter and Akhter are a possible mismatch for a person to resolve. The system never auto-corrects a name.",
    sourceUrl: "https://www.gov.uk/student-visa/documents-you-must-provide",
    keywords: ["name", "mismatch", "akter", "akhter"],
  },
  {
    id: "k12",
    text: "Interview answers must match the file. If the file says uncle and the answer says father, a person must fix the file or the answer so it is true.",
    sourceUrl: "https://www.gov.uk/student-visa",
    keywords: ["interview", "sponsor", "father", "uncle", "funding"],
  },
];

export const NO_SOURCE = "No verified source found. Ask your consultant.";

export function keywordRetrieve(query: string, limit = 3): Passage[] {
  const q = query.toLowerCase();
  const scored = KNOWLEDGE.map((passage) => {
    const hits = passage.keywords.filter((word) => q.includes(word)).length;
    const textHit = passage.text.toLowerCase().includes(q) ? 1 : 0;
    return { passage, score: hits + textHit };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((row) => row.passage);
}
