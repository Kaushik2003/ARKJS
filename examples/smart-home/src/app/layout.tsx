'use client';

import { ArkRuntimeProvider } from '@arkjs/runtime';
import { SmartHomeProvider } from '@/lib/store';
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <ArkRuntimeProvider>
          <SmartHomeProvider>
            {children}
          </SmartHomeProvider>
        </ArkRuntimeProvider>
      </body>
    </html>
  );
}
