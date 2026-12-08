"use client";

import Notice from "@/components/Notice";
import { COPY } from "@/lib/copy";

// 쪽을 불러오다 실패했을 때 — 오류 글 · 주소는 화면에 쓰지 않는다.
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="space-y-4">
      <Notice tone="warn" title={COPY.error.load} />
      <button
        type="button"
        onClick={() => retry()}
        className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-base font-semibold text-white"
      >
        {COPY.error.retry}
      </button>
    </div>
  );
}
