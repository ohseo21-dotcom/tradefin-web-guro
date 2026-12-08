import GradeBadge from "@/components/GradeBadge";
import { int, pct } from "@/lib/format";

// 등급 범례 — 데이터의 grade 칸 그대로 센 곳 수와 그 등급의 위험 점수 범위(최소–최대).
// 값은 쪽(서버)에서 계산해 넘긴다. 등급의 뜻을 지어내지 않는다.
export type LegendRow = { grade: string; count: number; min: number | null; max: number | null };

export default function GradeLegend({ rows }: { rows: LegendRow[] }) {
  return (
    <section aria-labelledby="grade-legend" className="rounded-lg border border-line bg-surface p-3">
      <h2 id="grade-legend" className="text-aux font-semibold text-muted">
        등급 범례 — 데이터의 grade 칸 기준 · 위험 점수 범위
      </h2>
      <ul className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        {rows.map((r) => (
          <li key={r.grade} className="flex items-center gap-2 text-aux text-ink">
            <GradeBadge grade={r.grade} />
            <span className="num">{int(r.count)}곳</span>
            <span className="text-muted">·</span>
            <span className="num">
              {r.count > 0 ? `${pct(r.min)}–${pct(r.max)}` : "—"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
