// 화면 문구 모음 — 글자를 고칠 때는 이 파일만 열면 된다.
// 서버 · 브라우저 양쪽에서 읽는 그냥 글자다(DB · process.env를 넣지 않는다).
// 상태 이름(확인 필요 · 확인했음) · 금액 · 등급 · 날짜 표시는 여기서 다루지 않는다.

export const COPY = {
  home: {
    greeting: "오늘 확인할 바이어를 정리해 두었어요",
    kpiBuyers: "관리 중인 바이어",
    kpiCaution: "주의가 필요한 바이어",
    kpiCautionAr: "주의 바이어 미수금",
    // 진행률 한 줄 — {done} / {total}은 서버가 DB에서 센 값으로 채운다
    weeklyProgress: (done: string, total: string) => `이번 주 확인 완료 ${done} / ${total}`,
    recentTitle: "최근 확인 기록",
  },

  review: {
    memoPlaceholder: "통화 내용, 입금 약속일 등을 적어 주세요",
    reviewerPlaceholder: "실명 대신 별명",
    saved: "기록했어요",
    empty: "아직 기록이 없어요. 첫 확인 내용을 남겨 보세요",
    // 상세 쪽 기록 카드를 눌러 이어서 작성할 때
    continuing: "이전 기록을 이어서 작성 중",
    cancel: "취소",
    // 메모 칸 앞머리 — {when}은 서버가 만든 "MM-DD HH:mm"
    continuePrefix: (when: string) => `[이전 기록 ${when}]`,
    continueCardLabel: (when: string) => `${when} 기록을 이어서 작성`,
  },

  // 서버 검사 문구(검사 순서는 actions.ts)
  check: {
    status: "상태를 골라 주세요",
    memoEmpty: "메모를 적어 주세요",
    memoShort: "메모를 3자 이상 적어 주세요",
    memoLong: "메모는 200자 이내로 적어 주세요",
    reviewerEmpty: "확인한 사람(별명)을 적어 주세요",
    reviewerLong: "별명은 20자 이내로 적어 주세요",
    buyerMissing: "바이어를 찾을 수 없습니다",
    saveFailed: "저장하지 못했습니다 — 잠시 뒤 다시 눌러 주세요",
  },

  error: {
    load: "데이터를 불러오지 못했어요. 새로고침해 주세요",
    retry: "새로고침",
  },
} as const;
