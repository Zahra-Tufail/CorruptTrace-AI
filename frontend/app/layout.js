
import "./globals.css";
import { Plus_Jakarta_Sans, Inter, Playfair_Display } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "CorruptTrace AI",
  description: "Financial Anomaly Detection and Geographical Intelligence Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${jakarta.variable} ${inter.variable} ${playfair.variable} font-[var(--font-inter)] antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
