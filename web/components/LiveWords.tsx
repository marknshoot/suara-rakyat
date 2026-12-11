"use client";

// Kata yang paling mendorong ulasan live ke nada negatif dan positif. Klik kata untuk menyaring daftar.

import { CLASS_HEX, LABEL_ID, nf, type Label } from "@/lib/fmt";
import { topWords, type LiveReview } from "@/lib/live";

export default function LiveWords({ items, onPick }: { items: LiveReview[]; onPick: (label: Label, word: string) => void }) {
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-2">
      {(["negative", "positive"] as Label[]).map((l) => {
        const words = topWords(items, l);
        return (
          <div key={l} className="poster rounded-xl border-2 border-aspal bg-white p-5" data-testid={`kata-${l}`}>
            <p className="kicker kicker-garis text-abu">{l === "negative" ? "Paling mendorong keluhan" : "Paling mendorong pujian"}</p>
            <p className="mt-2 text-xs text-abu">
              Kata yang paling kuat mendorong model ke nada {LABEL_ID[l].toLowerCase()} pada ulasan rentang ini. Klik kata untuk melihat ulasannya.
            </p>
            {words.length === 0 ? (
              <p className="mt-4 text-sm text-abu">Belum ada ulasan {LABEL_ID[l].toLowerCase()} pada rentang ini.</p>
            ) : (
              <ol className="mt-4 space-y-2">
                {words.map((w, i) => (
                  <li key={w.word} className="group grid grid-cols-[1.5rem_1fr_auto] items-center gap-2 text-sm">
                    <span className="font-mono text-xs text-abu">{i + 1}</span>
                    <button type="button" className="relative text-left" title="Lihat ulasan yang memuat kata ini" onClick={() => onPick(l, w.word)}>
                      <span
                        className="absolute inset-y-0 left-0 rounded-sm opacity-15 transition-opacity duration-300 group-hover:opacity-30"
                        style={{ width: `${((w.score / words[0].score) * 100).toFixed(1)}%`, background: CLASS_HEX[l] }}
                        aria-hidden
                      />
                      <span className="relative px-1.5 font-semibold">{w.word}</span>
                    </button>
                    <span className="text-right font-mono text-xs text-abu">{nf.format(w.docs)} ulasan</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        );
      })}
    </div>
  );
}
