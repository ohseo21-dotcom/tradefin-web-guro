"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { addReview } from "@/app/buyers/[id]/actions";
import Notice from "@/components/Notice";
import { COPY } from "@/lib/copy";

// 확인 기록 입력 칸 — 화면 움직임만. 검사 · 저장은 서버 액션(addReview)이 한다(언제나 새 줄 추가).
// 상태 단추 둘(하나만 선택): 확인 필요 = 노랑 · 확인했음 = 초록(고른 단추만 색이 든다).
const STATUSES = [
  { value: "확인 필요", on: "border-caution bg-caution-bg text-caution" },
  { value: "확인했음", on: "border-ok bg-ok-bg text-ok" },
] as const;
const FIRST_STATUS = "확인 필요";
const MEMO_MAX = 200;

/** 이전 기록을 이어서 쓸 때 넘어오는 값 — nonce가 바뀔 때마다 칸을 다시 채운다. */
export type ReviewDraft = { status: string; memo: string; when: string; nonce: number };

export default function ReviewForm({
  buyerId,
  draft = null,
  onClearDraft,
}: {
  buyerId: string;
  draft?: ReviewDraft | null;
  onClearDraft?: () => void;
}) {
  const [state, formAction, pending] = useActionState(addReview, { ok: false, message: "" });
  const [status, setStatus] = useState<string>(FIRST_STATUS);
  const [memo, setMemo] = useState("");
  const [reviewer, setReviewer] = useState("");
  const [showNotice, setShowNotice] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const memoRef = useRef<HTMLTextAreaElement>(null);
  // 칸을 채울 때마다 1씩 오른다 — 같은 카드를 다시 눌러도 스크롤 · 커서 이동이 다시 일어나게
  const [fillTick, setFillTick] = useState(0);

  // 결과가 오면 알림을 보인다. 저장되면 메모를 비우고 상태를 처음 값으로(작성자는 남긴다),
  // '이어서 작성 중'도 끝낸다. 성공 알림은 2초 뒤 사라진다(오류 알림은 고칠 때까지 남는다).
  useEffect(() => {
    if (!state.message) return;
    setShowNotice(true);
    if (!state.ok) return;
    setMemo("");
    setStatus(FIRST_STATUS);
    onClearDraft?.();
    const t = setTimeout(() => setShowNotice(false), 2000);
    return () => clearTimeout(t);
    // onClearDraft는 부모가 매번 새로 만들 수 있어 결과(state)가 바뀔 때만 돈다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // 카드를 누르면: 상태는 그 카드의 상태로, 메모는 "[이전 기록 MM-DD HH:mm] 원래 메모" + 빈 줄, 작성자는 비운다.
  useEffect(() => {
    if (!draft) return;
    const known = STATUSES.some((s) => s.value === draft.status);
    setStatus(known ? draft.status : FIRST_STATUS);
    setMemo(`${COPY.review.continuePrefix(draft.when)} ${draft.memo}\n`);
    setReviewer("");
    setShowNotice(false);
    setFillTick((n) => n + 1);
  }, [draft]);

  // 칸이 채워진 뒤: 입력 영역으로 부드럽게 올라가고, 커서를 메모 맨 끝(빈 줄)에 둔다.
  useEffect(() => {
    if (fillTick === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    formRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const el = memoRef.current;
    if (el) {
      el.focus({ preventScroll: true });
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [fillTick]);

  function onCancel() {
    setMemo("");
    setReviewer("");
    setStatus(FIRST_STATUS);
    setShowNotice(false);
    onClearDraft?.();
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  const over = memo.length > MEMO_MAX;

  return (
    <form ref={formRef} onSubmit={onSubmit} className="scroll-mt-4 space-y-4 rounded-lg border border-line bg-surface p-4">
      <input type="hidden" name="buyerId" value={buyerId} />

      {draft ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-accent bg-bg px-3 py-1">
          <p className="text-aux font-semibold text-accent" role="status">
            {COPY.review.continuing}
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 items-center rounded-md border border-line bg-bg px-4 text-base text-ink hover:bg-surface active:bg-surface"
          >
            {COPY.review.cancel}
          </button>
        </div>
      ) : null}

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
          ref={memoRef}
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
          value={reviewer}
          onChange={(e) => setReviewer(e.target.value)}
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
