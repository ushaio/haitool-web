import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HaiTool Web",
  description: "A polished utility platform built with Next.js, starting with regex and timestamp tools.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
