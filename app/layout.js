import { Fraunces, Caveat, Work_Sans } from "next/font/google";
import "@/styles/globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-geist",
});

export const metadata = {
  title: "Santa's Workshop Gift Finder",
  description:
    "Tell the elves who you're shopping for. Watch them argue about it. Let Santa decide.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${caveat.variable} ${workSans.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
