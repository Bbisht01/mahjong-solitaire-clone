import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/kaisei-decol/latin-700.css";
import "@fontsource/zen-maru-gothic/latin-500.css";
import "@fontsource/zen-maru-gothic/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mahjong Solitaire",
  description: "Match the tiles and clear the board across twelve layouts and six animated worlds.",
};
export const viewport: Viewport = { themeColor: "#1d2b3a" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
