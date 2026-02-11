import './globals.css';
import type { Metadata } from 'next';
import { ClientProviders } from './providers';

export const metadata: Metadata = {
  title: 'ArkStore - AI Powered Commerce',
  description: 'A demo of ArkJS capabilities in E-commerce',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 text-slate-900">
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
