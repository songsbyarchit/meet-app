import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meet — find people to go out with",
  description: "A social calendar that helps you meet friends in real life.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-[#0a0a0a] text-neutral-100">{children}</body>
    </html>
  );
}
