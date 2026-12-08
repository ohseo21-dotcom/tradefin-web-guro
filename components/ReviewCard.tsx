import Link from "next/link";

// 확인 기록 카드 — 상태 배지 · 메모 · 작성자 · 시간(시각 글자는 서버에서 kst()로 만들어 넘긴다).
// buyer를 주면(첫 화면 '최근 확인 기록') 카드 전체가 그 바이어 상세 쪽의 확인 기록 구역으로 가는 링크가 된다.
// 상세 쪽의 누르는 카드(이어서 작성)는 ReviewSection이 ReviewCardBody · Chevron을 가져다 쓴다.

type CardProps = {
  status: string;
  statusClass: string;
  memo: string;
  reviewer: string;
  time: string;
};

export function ReviewCardBody({
  status,
  statusClass,
  memo,
  reviewer,
  time,
  buyer,
}: CardProps & { buyer?: { id: string; name: string } }) {
  return (
    <div className="min-w-0 flex-1 space-y-2">
      {buyer ? (
        <p className="text-base font-semibold text-accent">
          {buyer.id} · {buyer.name}
        </p>
      ) : null}
      <div>
        <span className={`inline-flex items-center rounded border px-2 py-0.5 text-aux font-semibold ${statusClass}`}>
          {status}
        </span>
      </div>
      <p className="whitespace-pre-line text-base text-ink">{memo}</p>
      <p className="text-aux text-muted">
        {reviewer} · <span className="num">{time}</span>
      </p>
    </div>
  );
}

// 누를 수 있는 카드라는 표시 — 선 아이콘(>)
export function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0 text-muted"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

// 누르는 카드 공통 모양(바탕이 살짝 어두워진다)
export const PRESSABLE_CARD =
  "flex min-h-11 w-full items-center gap-3 rounded-lg border border-line bg-bg p-3 text-left hover:bg-surface active:bg-surface focus-visible:outline-2 focus-visible:outline-accent";

export default function ReviewCard(props: CardProps & { buyer?: { id: string; name: string } }) {
  const { buyer } = props;
  if (!buyer) {
    return (
      <li className="rounded-lg border border-line bg-bg p-3">
        <ReviewCardBody {...props} />
      </li>
    );
  }

  return (
    <li>
      <Link
        href={`/buyers/${buyer.id}#review-form`}
        aria-label={`${buyer.id} · ${buyer.name} 확인 기록 보기`}
        className={PRESSABLE_CARD}
      >
        <ReviewCardBody {...props} />
        <Chevron />
      </Link>
    </li>
  );
}
