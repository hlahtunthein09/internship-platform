import type { Metadata } from "next";
import localFont from "next/font/local";
import { Navigation } from "@/components/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getLocale } from "next-intl/server";
import { Suspense } from "react";
import "./globals.css";
import "@/components/student-screens/student-screens.css";
import "@/components/remaining-screens/remaining-screens.css";
import "@/components/remaining-screens/moderation.css";
import "@/components/community/community.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "InternConnect",
  description: "Student internship discovery and support platform",
};

const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "../public/fonts/inter/Inter-400.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/inter/Inter-500.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/inter/Inter-600.ttf", weight: "600", style: "normal" },
    { path: "../public/fonts/inter/Inter-700.ttf", weight: "700", style: "normal" },
  ],
});

async function IntlProvider({ children }: { children: React.ReactNode }) {
  const messages = await getMessages();
  const locale = await getLocale();
  return (
    <NextIntlClientProvider locale={locale} messages={messages}><div lang={locale}><Navigation>{children}</Navigation></div></NextIntlClientProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased`}>
          <Suspense fallback={<p role="status" aria-busy="true">…</p>}>
            <IntlProvider>{children}</IntlProvider>
          </Suspense>
      </body>
    </html>
  );
}
