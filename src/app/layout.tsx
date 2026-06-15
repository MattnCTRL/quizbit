import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";

const sans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const mono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const SITE = "https://quizbit.nublear.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "QuizBit — Level up your code knowledge",
    template: "%s · QuizBit",
  },
  description:
    "A fast, fun coding quiz arcade. Test yourself across 16 languages with multiple choice, predict-the-output, fill-the-blank and find-the-bug challenges. Rack up combos, climb the ranks. A Nublear game.",
  applicationName: "QuizBit",
  keywords: [
    "coding quiz",
    "programming game",
    "learn to code",
    "javascript quiz",
    "python quiz",
    "developer trivia",
    "Nublear",
  ],
  authors: [{ name: "Nublear" }],
  openGraph: {
    title: "QuizBit — Level up your code knowledge",
    description:
      "A fast, fun coding quiz arcade across 16 languages. Rack up combos, climb the ranks.",
    url: SITE,
    siteName: "QuizBit",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "QuizBit — Level up your code knowledge",
    description:
      "A fast, fun coding quiz arcade across 16 languages. Rack up combos, climb the ranks.",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#07060f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
