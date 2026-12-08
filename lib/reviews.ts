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

// 이번 주(서울 기준 월요일 0시부터) 진행률 — C등급 바이어 중 '확인했음' 기록이 하나라도 있는 곳 수.
const KST_MS = 9 * 60 * 60 * 1000;

function startOfWeekKst(now = new Date()): Date {
  const k = new Date(now.getTime() + KST_MS); // 서울 시각을 UTC 칸으로 읽는다
  const sinceMonday = (k.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() - sinceMonday) - KST_MS);
}

export async function getWeeklyProgress() {
  const since = startOfWeekKst();
  const [total, done] = await Promise.all([
    db().buyer.count({ where: { grade: "C" } }),
    db().buyer.count({
      where: { grade: "C", reviews: { some: { status: "확인했음", createdAt: { gte: since } } } },
    }),
  ]);
  return { done, total };
}

// 상태 배지: 연한 바탕 + 진한 글자 + 글자(색만으로 뜻을 나르지 않는다).
// 확인 필요 = 노랑 · 확인했음 = 초록. 그 밖의 예전 값은 회색으로 그대로 보인다.
const STATUS_CLASS: Record<string, string> = {
  "확인 필요": "border-caution bg-caution-bg text-caution",
  확인했음: "border-ok bg-ok-bg text-ok",
};

export const statusClass = (status: string) => STATUS_CLASS[status] ?? "border-line bg-surface text-muted";
