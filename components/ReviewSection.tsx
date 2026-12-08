"use client";

import { useState } from "react";
import { Chevron, PRESSABLE_CARD, ReviewCardBody } from "@/components/ReviewCard";
import ReviewForm, { type ReviewDraft } from "@/components/ReviewForm";
import { COPY } from "@/lib/copy";

// 상세 쪽 '확인 기록' — 입력 영역과 기록 카드 목록을 함께 그린다(화면 움직임만).
// 카드를 누르면 그 기록을 이어서 쓰도록 입력 영역을 채운다. 저장은 언제나 새 줄 추가 — 기존 기록은 그대로.
// 값은 서버가 DB에서 읽어 글자로 만들어 넘긴다(DB · data/ · process.env를 import하지 않는다).
export type ReviewItem = {
  id: number;
  status: string;
  statusClass: string;
  memo: string;
  reviewer: string;
  /** 카드에 보이는 시각(kst) */
  time: string;
  /** 메모 앞머리에 쓰는 시각 "MM-DD HH:mm" */
  short: string;
};

export default function ReviewSection({ buyerId, reviews }: { buyerId: string; reviews: ReviewItem[] }) {
  const [draft, setDraft] = useState<ReviewDraft | null>(null);

  function continueFrom(r: ReviewItem) {
    setDraft({ status: r.status, memo: r.memo, when: r.short, nonce: Date.now() });
  }

  return (
    <>
      <ReviewForm buyerId={buyerId} draft={draft} onClearDraft={() => setDraft(null)} />
      {reviews.length > 0 ? (
        <ul className="space-y-2">
          {reviews.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => continueFrom(r)}
                aria-label={COPY.review.continueCardLabel(r.short)}
                className={PRESSABLE_CARD}
              >
                <ReviewCardBody
                  status={r.status}
                  statusClass={r.statusClass}
                  memo={r.memo}
                  reviewer={r.reviewer}
                  time={r.time}
                />
                <Chevron />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base text-muted">{COPY.review.empty}</p>
      )}
    </>
  );
}
