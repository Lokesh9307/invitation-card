import type { Metadata, Viewport } from "next";
import {
  Berkshire_Swash,
  Cinzel,
  Cinzel_Decorative,
  Elsie_Swash_Caps,
} from "next/font/google";
import "./globals.css";

const berkshireSwash = Berkshire_Swash({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
  display: "swap",
});

const elsieSwashCaps = Elsie_Swash_Caps({
  subsets: ["latin"],
  weight: ["400", "900"],
  variable: "--font-display",
  display: "swap",
});

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-cinzel",
  display: "swap",
});

const cinzelNumerals = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-numeral",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Akshay & Payal — Reception Invitation",
  description:
    "Save the Date for the wedding reception of Akshay & Payal at Rama Celebrations, Nagpur on 28th February, 6 PM onwards.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#efe3cf",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${berkshireSwash.variable} ${elsieSwashCaps.variable} ${cinzelDecorative.variable} ${cinzelNumerals.variable}`}
    >
      <body className="min-h-dvh bg-[#efe3cf] text-[#49382D] selection:bg-[#A58A58]/25 selection:text-[#49382D]">
        {children}
      </body>
    </html>
  );
}
