import { keywordRetrieve, NO_SOURCE, type Passage } from "./knowledge";
import { looksBangla } from "./interview";

type Extractor = (text: string, options: { pooling: "mean"; normalize: boolean }) => Promise<{ data: Float32Array }>;

let extractor: Extractor | null = null;
let loadError = "";

export function cosine(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export async function loadModel(onProgress: (text: string) => void): Promise<boolean> {
  if (extractor) return true;
  const started = Date.now();
  try {
    onProgress("Loading Transformers.js v3 from jsDelivr…");
    const moduleUrl = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/+esm";
    const mod = (await import(
      /* webpackIgnore: true */
      /* @vite-ignore */
      moduleUrl
    )) as {
      pipeline: (
        task: string,
        model: string,
        options: { dtype: string; progress_callback?: (p: { status?: string; progress?: number }) => void },
      ) => Promise<Extractor>;
    };
    if (Date.now() - started > 45_000) {
      loadError = "Model load exceeded 45 seconds.";
      return false;
    }
    extractor = await mod.pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
      dtype: "q8",
      progress_callback: (p) => {
        const pct = typeof p.progress === "number" ? ` ${Math.round(p.progress)}%` : "";
        onProgress(`${p.status ?? "loading"}${pct}`);
      },
    });
    if (Date.now() - started > 45_000) {
      extractor = null;
      loadError = "Model load exceeded 45 seconds.";
      return false;
    }
    onProgress("On-device model ready.");
    return true;
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Model load failed.";
    onProgress(`Model load failed. ${loadError}`);
    return false;
  }
}

export function modelLoadError(): string {
  return loadError;
}

export async function embed(text: string): Promise<Float32Array | null> {
  if (!extractor) return null;
  const output = await extractor(text, { pooling: "mean", normalize: true });
  return output.data;
}

export async function relevanceScore(question: string, answer: string): Promise<{ score: number; method: "On-device AI" | "Rules-based" }> {
  if (looksBangla(answer) || looksBangla(question) || !extractor) {
    return { score: 0, method: "Rules-based" };
  }
  const a = await embed(question);
  const b = await embed(answer);
  if (!a || !b) return { score: 0, method: "Rules-based" };
  return { score: cosine(a, b), method: "On-device AI" };
}

export async function retrievePassages(query: string): Promise<{ passages: Passage[]; method: "On-device AI" | "Rules-based"; note: string }> {
  if (looksBangla(query) || !extractor) {
    const passages = keywordRetrieve(query);
    return { passages, method: "Rules-based", note: passages.length ? "" : NO_SOURCE };
  }
  const q = await embed(query);
  if (!q) {
    const passages = keywordRetrieve(query);
    return { passages, method: "Rules-based", note: passages.length ? "" : NO_SOURCE };
  }
  const ranked: Array<{ passage: Passage; score: number }> = [];
  for (const passage of (await import("./knowledge")).KNOWLEDGE) {
    const vec = await embed(passage.text);
    if (!vec) continue;
    ranked.push({ passage, score: cosine(q, vec) });
  }
  ranked.sort((a, b) => b.score - a.score);
  const top = ranked.filter((row) => row.score >= 0.25).slice(0, 3);
  if (!top.length) return { passages: [], method: "On-device AI", note: NO_SOURCE };
  return { passages: top.map((row) => row.passage), method: "On-device AI", note: "" };
}
