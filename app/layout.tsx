import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Suspense } from "react";
import { FeedbackButton } from "@/components/ui/FeedbackButton";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import { ToastProvider } from "@/components/ui/Toast";
import { getServerAuth } from "@/lib/auth/session";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["300", "400"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ambient Life",
    template: "%s · Ambient Life",
  },
  description:
    "Slow, intentional ambient video — rain, walks, fireplaces, and calm for your space.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Ambient Life",
    title: "Ambient Life",
    description:
      "Slow, intentional ambient video — rain, walks, fireplaces, and calm for your space.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&h=630&q=80",
        width: 1200,
        height: 630,
        alt: "Ambient Life — calm, editorial video",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ambient Life",
    description:
      "Slow, intentional ambient video — rain, walks, fireplaces, and calm for your space.",
    images: [
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&h=630&q=80",
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: "#2D6A4F",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const auth = await getServerAuth();
  const showFeedback = auth?.profile?.plan === "premium";

  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <ToastProvider>
          <div className="min-h-screen bg-bg-base">
            <Suspense fallback={null}>
              <NavigationProgress />
            </Suspense>
            {children}
            {showFeedback ? <FeedbackButton /> : null}
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
