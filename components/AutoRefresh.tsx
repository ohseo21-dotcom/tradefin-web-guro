"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// 일정 시간마다 서버에서 이 쪽을 다시 읽는다(router.refresh — 쪽 전체를 다시 불러오지 않는다).
// 탭이 화면에 보일 때만 읽는다. 시각 글자(lastRead)는 서버에서 kst()로 만들어 받는다.
export default function AutoRefresh({ lastRead, seconds = 10 }: { lastRead: string; seconds?: number }) {
  const router = useRouter();
  const [on, setOn] = useState(true);

  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [on, seconds, router]);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <p className="text-aux text-muted" aria-live="polite">
        {on ? `자동으로 새로 읽는 중 · ${seconds}초마다` : "자동 새로 읽기 멈춤"} · 마지막 읽음{" "}
        <span className="num">{lastRead}</span>
      </p>
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        aria-pressed={!on}
        className="inline-flex min-h-11 items-center rounded-md border border-line bg-bg px-3 text-aux text-ink hover:bg-surface"
      >
        {on ? "멈추기" : "다시 켜기"}
      </button>
    </div>
  );
}
