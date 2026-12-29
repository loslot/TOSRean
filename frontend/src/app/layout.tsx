import type { Metadata } from "next";
import { Geist_Mono, Google_Sans } from "next/font/google";
import { Suspense } from "react";
import { FallingPetals, KhmerFooter } from "@/components/layout/khmer-footer";
import { LocaleProvider } from "@/components/layout/locale-provider";
import { QueryProvider } from "@/components/layout/query-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeProvider } from "@/components/layout/theme-provider";
import "./globals.css";

const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin", "khmer"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TOSRean",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${googleSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Suspense>
            <LocaleProvider>
              <FallingPetals />
              <QueryProvider>
                <SiteHeader />
                {children}
              </QueryProvider>
              <KhmerFooter />
            </LocaleProvider>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
