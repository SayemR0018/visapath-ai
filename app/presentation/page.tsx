import { Slides } from "@/components/Slides";

const SLIDES = [
  { title: "VisaPath AI", body: "Catch the visa file problem before the visa officer does." },
  { title: "User", body: "Nusrat Jahan, Shapla Study Visa Desk, Dhanmondi. UK and Canada student files." },
  { title: "Pain", body: "Demo assumption: 180 hours and BDT 54,000 of checking per intake. GBP 558 at stake on each UK file." },
  { title: "Workflow", body: "Intake, Evidence, Checks, Interview, Form draft, Human approval, Ready for the applicant to file." },
  { title: "Rules", body: "UK money, CAS, TB, documents, surcharge. Canada funds and documents. Sources checked 2026-12-26." },
  { title: "AI versus rules", body: "Rules handle dates and money. On-device AI judges free text. Bangla falls back to keywords." },
  { title: "Human approval", body: "An open blocking issue stops approval. Only an admin may override, with a logged reason." },
  { title: "Ask", body: "Try the user demo on CASE-1002. Not legal advice." },
];

export default function PresentationPage() {
  return (
    <main>
      <Slides slides={SLIDES} />
    </main>
  );
}
