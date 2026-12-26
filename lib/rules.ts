import { CHECKED_ON } from "./dates";

export type Rule = {
  id: string;
  country: "UK" | "Canada" | "Both";
  text: string;
  sourceUrl: string;
  checkedOn: string;
};

export const RULES: Rule[] = [
  {
    id: "uk-fee",
    country: "UK",
    text: "Student visa fee outside the UK is GBP 558. Earliest application is 6 months before course start. Decisions usually within 3 weeks.",
    sourceUrl: "https://www.gov.uk/student-visa",
    checkedOn: CHECKED_ON,
  },
  {
    id: "uk-money",
    country: "UK",
    text: "Living costs per month, up to 9 months: London GBP 1,570; elsewhere GBP 1,203. Money held 28 days in a row; the 28-day period must end within 31 days of the application date.",
    sourceUrl: "https://www.gov.uk/student-visa/money",
    checkedOn: CHECKED_ON,
  },
  {
    id: "uk-cas",
    country: "UK",
    text: "Apply within 6 months of receiving the CAS.",
    sourceUrl: "https://www.gov.uk/student-visa/course",
    checkedOn: CHECKED_ON,
  },
  {
    id: "uk-docs",
    country: "UK",
    text: "Passport and CAS always. ATAS for some courses. Under 18: consent from both parents or guardians, proof of relationship, birth certificate.",
    sourceUrl: "https://www.gov.uk/student-visa/documents-you-must-provide",
    checkedOn: CHECKED_ON,
  },
  {
    id: "uk-tb",
    country: "UK",
    text: "Bangladesh is on the TB test list.",
    sourceUrl: "https://www.gov.uk/tb-test-visa",
    checkedOn: CHECKED_ON,
  },
  {
    id: "uk-ihc",
    country: "UK",
    text: "Healthcare surcharge GBP 776 per year for students. From outside the UK: up to 6 months is 0; over 6 and under 12 is a full year; beyond whole years, up to 6 extra months adds half, more adds a full year.",
    sourceUrl: "https://www.gov.uk/healthcare-immigration-application/how-much-pay",
    checkedOn: CHECKED_ON,
  },
  {
    id: "ca-funds",
    country: "Canada",
    text: "From 1 September 2026, living funds for one person outside Quebec are CAD 23,448, excluding tuition and transport.",
    sourceUrl:
      "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html",
    checkedOn: CHECKED_ON,
  },
  {
    id: "ca-docs",
    country: "Canada",
    text: "Letter of acceptance, identity and funds always; provincial attestation letter in most cases; Quebec needs a CAQ; letter of explanation recommended.",
    sourceUrl:
      "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html",
    checkedOn: CHECKED_ON,
  },
];

export function ruleById(id: string): Rule | undefined {
  return RULES.find((rule) => rule.id === id);
}
