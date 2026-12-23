import localFont from "next/font/local";
import { Josefin_Sans, Plus_Jakarta_Sans } from "next/font/google";

/**
 * Quick Collect Canonical Typeface — PP Telegraf
 * Local OTF files loaded directly from /public/fonts with zero faux-bold synthesis.
 */
export const ppTelegraf = localFont({
  src: [
    {
      path: "../../public/fonts/PPTelegraf-UltraLight.otf",
      weight: "200 300",
      style: "normal",
    },
    {
      path: "../../public/fonts/PPTelegraf-Regular.otf",
      weight: "400 500",
      style: "normal",
    },
    {
      path: "../../public/fonts/PPTelegraf-UltraBold.otf",
      weight: "600 800",
      style: "normal",
    },
  ],
  variable: "--font-pp-telegraf",
  display: "swap",
  preload: true,
});

/**
 * Geometric Sans Diacritic Fallback — Plus Jakarta Sans
 * Provides full glyph coverage for Yorùbá, Igbo, Twi, and tonal marks
 * whenever a character is absent from PP Telegraf.
 */
export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-diacritic-fallback",
  display: "swap",
});

/**
 * Brand Wordmark Typeface — Josefin Sans Bold
 * Reserved strictly for the lowercase `quick collect` wordmark.
 */
export const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-wordmark",
  display: "swap",
});

export const qcFontVariables = `${ppTelegraf.variable} ${plusJakartaSans.variable} ${josefinSans.variable}`;
