import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "QuoteRep — answer every quote request in 30 seconds",
  description:
    "QuoteRep is an AI sales engineer for industrial suppliers. It finds the right product in your datasheets, checks every spec, and hands your sales team a complete quote request.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
