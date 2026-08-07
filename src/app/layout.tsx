import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Appealo — Appeal Letter Assistant",
  description:
    "AI-powered assistant for generating prior-authorization appeal letters",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
