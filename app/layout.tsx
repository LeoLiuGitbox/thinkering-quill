import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thinkering Quill — Reading and Writing Practice",
  description: "Focused reading comprehension and creative writing practice for selective exam preparation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
