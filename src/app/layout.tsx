import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'My Excel',
  description: 'Smart Excel Spreadsheet & Daily Financial Statement Management',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" data-theme="dark" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
