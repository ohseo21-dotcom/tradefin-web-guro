"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { addReview } from "@/app/buyers/[id]/actions";
import Notice from "@/components/Notice";
import { COPY } from "@/lib/copy";

// 확인 기록 입력 칸 — 화면 움직임만. 검사 · 저장은 서버 액션(addReview)이 한다.
// 상태 단추 둘(하나만 선택): 확인 필요 = 노랑 · 확인했음 = 초록(고른 단추만 색이 든다).
const STATUSES = [
  { value: "확인 필요", on: "border-caution bg-caution-bg text-caution" },
  { value: "확인했음", on: "border-ok bg-ok-bg text-ok" },
] as const;
const FIRST_STATUS = "확인 필요";
const MEMO_MAX = 200;

export default function ReviewForm({ buyerId }: { buyerId: string }) {
  const [state, formAction, pending] = useActionState(addReview, { ok: false, message: "" });
  const [status, setStatus] = useState<string>(FIRST_STATUS);
  const [memo, setMemo] = useState("");
  const [showNotice, setShowNotice] = useState(false);

  // 결과가 오면 알림을 보인다. 저장되면 메모를 비우고 상태를 처음 값으로(작성자는 남긴다),
  // 성공 알림은 2초 뒤 사라진다(오류 알림은 고칠 때까지 남는다).
  useEffect(() => {
    if (!state.message) return;
    setShowNotice(true);
    if (!state.ok) return;
    setMemo("");
    setStatus(FIRST_STATUS);
    const t = setTimeout(() => setShowNotice(false), 2000);
    return () => clearTimeout(t);
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  const over = memo.length > MEMO_MAX;

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-line bg-surface p-4">
      <input type="hidden" name="buyerId" value={buyerId} />

      <fieldset className="space-y-2">
        <legend className="text-base font-semibold text-ink">상태</legend>
        <div className="grid grid-cols-2 gap-2">
          {STATUSES.map((s) => {
            const checked = status === s.value;
            return (
              <label
                key={s.value}
                className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 text-base font-semibold ${
                  checked ? s.on : "border-line bg-bg text-muted"
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value={s.value}
                  checked={checked}
                  onChange={() => setStatus(s.value)}
                  className="size-4"
                />
                {s.value}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-1">
        <label htmlFor="review-memo" className="text-base font-semibold text-ink">
          메모
        </label>
        <textarea
          id="review-memo"
          name="memo"
          rows={4}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder={COPY.review.memoPlaceholder}
          className="block w-full rounded-md border border-line bg-bg p-3 text-base text-ink"
        />
        <p className={`num text-right text-aux ${over ? "font-semibold text-warn" : "text-muted"}`}>
          {memo.length}/{MEMO_MAX}
        </p>
      </div>

      <div className="space-y-1">
        <label htmlFor="review-reviewer" className="text-base font-semibold text-ink">
          작성자(별명)
        </label>
        <input
          id="review-reviewer"
          name="reviewer"
          type="text"
          placeholder={COPY.review.reviewerPlaceholder}
          className="block min-h-11 w-full rounded-md border border-line bg-bg px-3 text-base text-ink"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex min-h-11 w-full items-center justify-center rounded-md bg-accent px-4 text-base font-semibold text-white disabled:opacity-60 sm:w-auto"
      >
        {pending ? "저장 중…" : "저장"}
      </button>

      {showNotice && state.message ? <Notice tone={state.ok ? "ok" : "warn"} title={state.message} /> : null}
    </form>
  );
}
