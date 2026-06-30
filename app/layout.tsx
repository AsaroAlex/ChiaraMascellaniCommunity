import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chiara Mascellani Tango",
  description:
    "Il tango come sensazione, ascolto, incontro e conoscenza dell'altro.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
