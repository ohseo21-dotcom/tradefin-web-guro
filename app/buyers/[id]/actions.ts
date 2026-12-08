"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { COPY } from "@/lib/copy";

// 확인 기록 쓰기 — 검사는 서버가 한다(브라우저 검사는 건너뛸 수 있다).
// 이 파일은 async 함수만 export한다. 문구는 lib/copy.ts.
const STATUSES = ["확인 필요", "확인했음"];
const C = COPY.check;

export async function addReview(
  _prev: { ok: boolean; message: string },
  formData: FormData,
): Promise<{ ok: boolean; message: string }> {
  const buyerId = String(formData.get("buyerId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const memo = String(formData.get("memo") ?? "").trim();
  const reviewer = String(formData.get("reviewer") ?? "").trim();

  if (!STATUSES.includes(status)) return { ok: false, message: C.status };
  if (memo.length === 0) return { ok: false, message: C.memoEmpty };
  if (memo.length < 3) return { ok: false, message: C.memoShort };
  if (memo.length > 200) return { ok: false, message: C.memoLong };
  if (reviewer.length === 0) return { ok: false, message: C.reviewerEmpty };
  if (reviewer.length > 20) return { ok: false, message: C.reviewerLong };

  try {
    const buyer = await db().buyer.findUnique({ where: { id: buyerId }, select: { id: true } });
    if (!buyer) return { ok: false, message: C.buyerMissing };

    await db().review.create({ data: { buyerId, status, memo, reviewer } });
  } catch {
    return { ok: false, message: C.saveFailed };
  }

  revalidatePath(`/buyers/${buyerId}`);
  revalidatePath("/");
  return { ok: true, message: COPY.review.saved };
}
