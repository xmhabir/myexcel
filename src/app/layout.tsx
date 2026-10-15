import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Transport Fleet ERP 2026 | Karim Group',
  description:
    'Advanced Fleet & Counter Financial Management ERP System with Daily Cash Statements, Audit Trails, and Shift Reconciliation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
