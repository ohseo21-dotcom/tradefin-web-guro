import AutoRefresh from "@/components/AutoRefresh";
import DeployBadge from "@/components/DeployBadge";
import GradeLegend, { type LegendRow } from "@/components/GradeLegend";
import KpiCard from "@/components/KpiCard";
import Notice from "@/components/Notice";
import PageHeader from "@/components/PageHeader";
import ReviewCard from "@/components/ReviewCard";
import { getBuyers } from "@/lib/buyers";
import { COPY } from "@/lib/copy";
import { int, kst, pct, usd } from "@/lib/format";
import { GRADES } from "@/lib/metrics";
import { getRecentReviews, getWeeklyProgress, statusClass } from "@/lib/reviews";

export const dynamic = "force-dynamic";

// 첫 화면 — 숫자는 DB에서 요청 때마다 읽어 계산한다(손으로 적은 숫자 없음).
export default async function Home() {
  const buyers = await getBuyers();
  const recent = await getRecentReviews(5);
  const weekly = await getWeeklyProgress();
  const total = buyers.length;
  const gradeC = buyers.filter((b) => b.grade === "C");
  const arAll = buyers.reduce((sum, b) => sum + b.openArUsd, 0);
  const arC = gradeC.reduce((sum, b) => sum + b.openArUsd, 0);

  // 등급 범례: 등급마다 곳 수와 위험 점수(pd30d) 최소–최대 — 등급은 grade 칸 그대로
  const legend: LegendRow[] = GRADES.map((g) => {
    const pds = buyers.filter((b) => b.grade === g).map((b) => b.pd30d);
    return {
      grade: g,
      count: pds.length,
      min: pds.length ? Math.min(...pds) : null,
      max: pds.length ? Math.max(...pds) : null,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="한빛정밀 바이어 관리"
        asof="2026-09-30 · (가상) 합성 데이터"
        line={COPY.home.greeting}
      />

      <section aria-label="요약 숫자" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard label={COPY.home.kpiBuyers} value={`${int(total)}곳`} sub="Supabase DB에서 읽음" />
        <KpiCard label={COPY.home.kpiCaution} value={`${int(gradeC.length)}곳`} sub="등급은 데이터의 grade 칸 그대로" />
        <KpiCard label={COPY.home.kpiCautionAr} value={usd(arC)} sub={`전체 미결 ${usd(arAll)}의 ${pct(arAll > 0 ? arC / arAll : null)}`} />
      </section>

      <p className="num text-base font-semibold text-ink">
        {COPY.home.weeklyProgress(int(weekly.done), int(weekly.total))}
      </p>

      <GradeLegend rows={legend} />

      <Notice tone="ok" title="이 쪽이 보이면 배포 성공">
        휴대폰으로도 같은 주소를 열어 보세요. 아래 배지가 <span className="num">production · 커밋 7자리 · icn1</span>이면
        Vercel 서버(서울)에서 도는 중이고, <span className="num">내 PC · development</span>이면 내 PC에서 도는 중입니다.
      </Notice>

      <section aria-labelledby="recent-reviews" className="space-y-3">
        <h2 id="recent-reviews" className="text-lg font-semibold text-ink">
          {COPY.home.recentTitle}
        </h2>
        <AutoRefresh lastRead={kst(new Date(), true)} />
        {recent.length > 0 ? (
          <ul className="space-y-2">
            {recent.map((r) => (
              <ReviewCard
                key={r.id}
                buyer={{ id: r.buyerId, name: r.buyer.name }}
                status={r.status}
                statusClass={statusClass(r.status)}
                memo={r.memo}
                reviewer={r.reviewer}
                time={kst(r.createdAt)}
              />
            ))}
          </ul>
        ) : (
          <p className="text-base text-muted">{COPY.review.empty}</p>
        )}
      </section>

      <DeployBadge />
    </div>
  );
}
