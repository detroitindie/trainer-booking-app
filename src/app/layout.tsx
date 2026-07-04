import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Запис на тренування",
  description: "Бронювання групових тренувань",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uk"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
