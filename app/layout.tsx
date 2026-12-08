import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

const SITE_NAME = "한빛정밀 바이어 관리";
const SITE_DESCRIPTION = "바이어 미수금과 확인 기록을 한눈에 보는 사내 도구 (가상 데이터)";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // 링크를 공유할 때 미리보기(메신저 · SNS)에 쓰이는 제목 · 설명
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col bg-bg font-sans text-ink antialiased">
        <SiteNav />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">{children}</main>
        <footer className="border-t border-line">
          <p className="mx-auto w-full max-w-5xl px-4 py-4 text-sm text-muted sm:px-6">
            (가상) 한빛정밀(주) · 합성 데이터 · 결정은 사람이 합니다
          </p>
        </footer>
      </body>
    </html>
  );
}
