import { Archivo, Barlow_Condensed } from 'next/font/google';

export const matchDisplay = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  variable: '--font-match-display',
});

export const matchBody = Archivo({
  subsets: ['latin'],
  variable: '--font-match-body',
});

export const matchFontClassName = `${matchDisplay.variable} ${matchBody.variable}`;
