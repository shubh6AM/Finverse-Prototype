import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FUCK – Financial Understanding through Concepts & Know-how',
  description:
    "Don't Just Learn Finance. Experience It. FUCK (Financial Understanding through Concepts & Know-how): practical finance education, financial modelling, accounting lab, stock market simulator, business simulation game, quant, and AI finance tutor.",
  openGraph: {
    title: 'FUCK – Financial Understanding through Concepts & Know-how',
    description:
      "Don't Just Learn Finance. Experience It. Financial Understanding through Concepts & Know-how from beginner to CFO level.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FUCK – Financial Understanding through Concepts & Know-how',
    description:
      "Don't Just Learn Finance. Experience It. Interactive curriculum, labs, and simulations.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900/40 dark:selection:text-blue-100"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
