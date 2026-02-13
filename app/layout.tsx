import type { Metadata, Viewport } from "next";
import { Providers } from "@/shared/lib/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "AZV Motors",
  description: "Каршеринг — аренда автомобилей в Алматы",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
