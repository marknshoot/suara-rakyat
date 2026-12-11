"use client";

// Kartu angka, bar komposisi nada, dan kecocokan dengan bintang untuk ulasan yang diambil langsung.

import { CLASS_HEX, INK, LABEL_ID, LABELS, nf, pct, type Label } from "@/lib/fmt";
import { countTones, repliedShare, starAgreement, type LiveReview } from "@/lib/live";
import { useWidth } from "@/lib/useWidth";

function Stat({ k, v, s, dot, id }: { k: string; v: string; s: string; dot?: string; id: string }) {
  return (
    <div className="poster rounded-xl border-2 border-aspal bg-white p-4" data-testid={id}>
      <p className="kicker kicker-garis flex items-center gap-2 text-abu">
        {dot && <span className="h-2.5 w-2.5 rounded-full" style={{ background: dot }} aria-hidden />}
        {k}
      </p>
      <p className="display mt-3 text-4xl sm:text-5xl">
        <span className="angka">{v}</span>
      </p>
      <p className="mt-1 text-xs text-abu">{s}</p>
    </div>
  );
}

function StackBar({ counts }: { counts: Record<Label, number> }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const total = LABELS.reduce((s, l) => s + counts[l], 0) || 1;
  const H = 36;
  const gap = 2;
  const parts = LABELS.filter((l) => counts[l] > 0);
  const usable = width - gap * (parts.length - 1);
  const widths = parts.map((l) => (counts[l] / total) * usable);
  const offsets = widths.map((_, i) => widths.slice(0, i).reduce((s, w) => s + w, 0) + gap * i);
  return (
    <div ref={ref} className="mt-4">
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} role="img" aria-label="Komposisi negatif, netral, positif">
        {parts.map((l, i) => (
          <g key={l}>
            <rect x={offsets[i]} y={0} width={widths[i]} height={H} rx={3} fill={CLASS_HEX[l]} />
            {widths[i] > 54 && (
              <text
                x={offsets[i] + widths[i] / 2}
                y={H / 2 + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={600}
                fill={l === "neutral" ? INK.primary : INK.surface}
                fontFamily="Plus Jakarta Sans, Arial, sans-serif"
              >
                {pct(counts[l] / total, 0)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function LiveSummary({ items }: { items: LiveReview[] }) {
  const c = countTones(items);
  const terbaca = c.negative + c.neutral + c.positive;
  const takTerbaca = items.length - terbaca;
  const cocok = starAgreement(items);
  const dibalas = repliedShare(items);

  return (
    <div className="mt-6" data-testid="ringkasan">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat
          id="stat-total"
          k="Ulasan dibaca"
          v={nf.format(terbaca)}
          s={takTerbaca ? `${nf.format(takTerbaca)} lainnya tidak terbaca` : "semua ulasan terbaca"}
        />
        {LABELS.map((l) => (
          <Stat
            key={l}
            id={`stat-${l}`}
            k={LABEL_ID[l]}
            v={pct(terbaca ? c[l] / terbaca : 0)}
            s={`${nf.format(c[l])} ulasan`}
            dot={CLASS_HEX[l]}
          />
        ))}
      </div>
      {terbaca > 0 && <StackBar counts={c} />}
      <div className="mt-4 space-y-1 text-sm text-aspal-2">
        {cocok !== null && (
          <p data-testid="kecocokan-bintang">
            Nada hasil model sama dengan nada dari bintang pada <strong>{pct(cocok)}</strong> ulasan terbaca. Selisihnya biasanya ulasan yang
            isinya tidak sejalan dengan bintang yang diberikan, misalnya bintang lima berisi keluhan.
          </p>
        )}
        {dibalas !== null && <p>Pengembang sudah membalas {pct(dibalas)} ulasan pada rentang ini.</p>}
      </div>
    </div>
  );
}
