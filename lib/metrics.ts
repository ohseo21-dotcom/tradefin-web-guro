import type { Buyer, Grade } from "@/lib/buyers";

// 계산만 하는 순수 함수 — 화면 글자는 만들지 않는다(형식은 lib/format.ts).
// 등급은 데이터의 grade 칸 그대로 쓴다(pd30d로 다시 매기지 않는다).
export const GRADES: Grade[] = ["S", "A", "B", "C"];

const sum = (xs: number[]) => xs.reduce((a, v) => a + v, 0);

export function kpis(buyers: Buyer[]) {
  const c = buyers.filter((b) => b.grade === "C");
  const arAll = sum(buyers.map((b) => b.openArUsd));
  const arC = sum(c.map((b) => b.openArUsd));
  return {
    cCount: c.length,
    cArUsd: arC,
    cShare: arAll > 0 ? arC / arAll : null,
    arUsd: arAll,
    count: buyers.length,
    overdueUsd: sum(buyers.map((b) => b.overdueUsd)),
    overdueCount: buyers.filter((b) => b.overdueUsd > 0).length,
  };
}

export function gradeCounts(buyers: Buyer[]): { grade: Grade; count: number }[] {
  return GRADES.map((g) => ({ grade: g, count: buyers.filter((b) => b.grade === g).length }));
}

function byRisk(a: Buyer, b: Buyer) {
  return b.pd30d - a.pd30d || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

export function topRisk(buyers: Buyer[], n = 10): Buyer[] {
  return [...buyers].sort(byRisk).slice(0, n);
}

export function byRegion(buyers: Buyer[]) {
  const map = new Map<string, { region: string; count: number; arUsd: number; cArUsd: number }>();
  for (const b of buyers) {
    const r = map.get(b.region) ?? { region: b.region, count: 0, arUsd: 0, cArUsd: 0 };
    r.count += 1;
    r.arUsd += b.openArUsd;
    if (b.grade === "C") r.cArUsd += b.openArUsd;
    map.set(b.region, r);
  }
  return [...map.values()]
    .map((r) => ({ ...r, cShare: r.arUsd > 0 ? r.cArUsd / r.arUsd : null }))
    .sort((a, b) => b.arUsd - a.arUsd);
}

export function isGrade(v: unknown): v is Grade {
  return typeof v === "string" && (GRADES as string[]).includes(v);
}

export function filterByGrade(buyers: Buyer[], grade: unknown): Buyer[] {
  const list = isGrade(grade) ? buyers.filter((b) => b.grade === grade) : buyers;
  return [...list].sort(byRisk);
}
