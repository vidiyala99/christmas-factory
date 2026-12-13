import type { Metadata, Viewport } from 'next';
import { Caveat, Fraunces, Work_Sans } from 'next/font/google';
import './globals.css';

const display = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['SOFT', 'opsz'], variable: '--font-display' });
const body = Work_Sans({ subsets: ['latin'], variable: '--font-body' });
const handwriting = Caveat({ subsets: ['latin'], preload: false, variable: '--font-hand' });

export const metadata: Metadata = {
  title: 'Christmas Factory',
  description: 'Personal Christmas invites for the family, built from one line per person.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1d4a37',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${handwriting.variable}`}>
      <body>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
