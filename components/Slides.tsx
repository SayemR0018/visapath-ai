"use client";

import { useEffect, useState } from "react";

export function Slides({ slides }: { slides: Array<{ title: string; body: string }> }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight" || event.key === " ") setIndex((value) => Math.min(slides.length - 1, value + 1));
      if (event.key === "ArrowLeft") setIndex((value) => Math.max(0, value - 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slides.length]);
  const slide = slides[index];
  return (
    <section className="panel min-h-[50vh]">
      <p className="mb-2 text-sm text-[var(--muted)]">
        Slide {index + 1} of {slides.length}. Use arrow keys.
      </p>
      <h1 className="mb-4 text-3xl font-semibold">{slide.title}</h1>
      <p className="max-w-3xl whitespace-pre-wrap">{slide.body}</p>
      <div className="mt-6 flex gap-2">
        <button type="button" className="btn" onClick={() => setIndex(Math.max(0, index - 1))}>
          Previous
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIndex(Math.min(slides.length - 1, index + 1))}
        >
          Next
        </button>
      </div>
    </section>
  );
}
