import { db } from "@/lib/db";

// 확인 기록 읽기 — 서버 전용(서버 컴포넌트에서만 부른다). 최신이 위.
const NEWEST_FIRST = [{ createdAt: "desc" as const }, { id: "desc" as const }];

export async function getReviews(buyerId: string, take = 20) {
  return db().review.findMany({ where: { buyerId }, orderBy: NEWEST_FIRST, take });
}

export async function getRecentReviews(take = 5) {
  return db().review.findMany({
    orderBy: NEWEST_FIRST,
    take,
    include: { buyer: { select: { name: true } } },
  });
}

// 상태 배지: 색 + 글자(색만으로 뜻을 나르지 않는다).
export const STATUS_CLASS: Record<string, string> = {
  "확인 필요": "border-warn text-warn",
  "확인 완료": "border-accent text-accent",
  보류: "border-line text-muted",
};

export const statusClass = (status: string) => STATUS_CLASS[status] ?? "border-line text-muted";
