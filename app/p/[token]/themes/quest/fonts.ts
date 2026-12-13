import { Cinzel, Work_Sans } from 'next/font/google';

const display = Cinzel({
  subsets: ['latin'],
  variable: '--font-quest-display',
});

const body = Work_Sans({
  subsets: ['latin'],
  variable: '--font-quest-body',
});

export const questFonts = `${display.variable} ${body.variable}`;
