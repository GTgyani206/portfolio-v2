import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Klee One, Yuji Mai and M PLUS 1 Code are Japanese typefaces (SIL OFL, from Google
// Fonts), self-hosted and cut down to the characters the site uses. Gokure Japan is a
// demo display font with its own licence: see app/fonts/gokure-japan-LICENSE.txt.

// Klee One: a kyokasho (textbook) pen hand, so even English keeps Japanese strokes.
const sans = localFont({
  src: [
    { path: "./fonts/klee-one-400.woff2", weight: "400" },
    { path: "./fonts/klee-one-600.woff2", weight: "600" },
  ],
  variable: "--font-sans",
  display: "swap",
});

// Gokure Japan: dry-brush lettering for names and headings. It has letters only,
// so digits and punctuation fall through to Klee One.
const display = localFont({
  src: "./fonts/gokure-japan-demo.ttf",
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

// Yuji Mai, cut down to the one character it draws here: the brushed 庭 mark.
const kanji = localFont({
  src: "./fonts/yuji-mai-niwa.woff2",
  weight: "400",
  variable: "--font-kanji",
  display: "swap",
});

const mono = localFont({
  src: "./fonts/m-plus-1-code.woff2",
  weight: "100 700",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gyanendra Thakur",
  description:
    "Full-stack developer working across web and GenAI. A portfolio you explore like a desktop, set in a living halftone koi garden.",
};

export const viewport: Viewport = {
  themeColor: "#d3e9f5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${kanji.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
