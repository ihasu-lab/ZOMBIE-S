import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "ゾンビ生存確率診断 | Zombie Survival Index",
  description:
    "28時間後・28日後・28週後の3フェーズであなたの生存確率を診断！歩く・走るシナリオ切替、拡張11問＆モラル8問に対応。",
  openGraph: {
    title: "ゾンビ生存確率診断 | Zombie Survival Index",
    description:
      "28時間後・28日後・28週後の生存確率と死因、二つ名をポップ＆ブラックに診断。",
    type: "website",
    locale: "ja_JP",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "ゾンビ生存確率診断" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ゾンビ生存確率診断 | Zombie Survival Index",
    description:
      "28時間後・28日後・28週後の生存確率と死因、二つ名をポップ＆ブラックに診断。",
    images: ["/api/og"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="bg-comic-grid antialiased text-slate-50 selection:bg-lime-400 selection:text-slate-950">
        <div className="min-h-screen flex flex-col">
          <main className="flex-1">{children}</main>
          <footer className="border-t-2 border-slate-800/80 bg-slate-950/70 py-6 text-center text-xs text-slate-400">
            <div className="mx-auto max-w-4xl px-4 space-y-1">
              <p className="font-bold tracking-wide text-slate-300">
                ZOMBIE SURVIVAL INDEX — ゾンビ生存確率診断
              </p>
              <p>
                本診断はジョーク・エンタメ目的の指標です。改善日数は「ネタ補正目安」であり、実際の防災・安全を保証するものではありません。
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
