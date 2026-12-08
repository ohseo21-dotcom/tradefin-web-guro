import Link from "next/link";

// 확인 기록 카드 한 장 — 상태 배지 · 메모 · 작성자 · 시간(시각 글자는 서버에서 kst()로 만들어 넘긴다).
// buyer를 주면 맨 위에 바이어 링크(첫 화면 '최근 확인 기록')를 보인다.
export default function ReviewCard({
  status,
  statusClass,
  memo,
  reviewer,
  time,
  buyer,
}: {
  status: string;
  statusClass: string;
  memo: string;
  reviewer: string;
  time: string;
  buyer?: { id: string; name: string };
}) {
  return (
    <li className="space-y-2 rounded-lg border border-line bg-bg p-3">
      {buyer ? (
        <Link
          href={`/buyers/${buyer.id}`}
          className="flex min-h-11 items-center text-base font-semibold text-accent underline-offset-2 hover:underline"
        >
          {buyer.id} · {buyer.name}
        </Link>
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
    </li>
  );
}
