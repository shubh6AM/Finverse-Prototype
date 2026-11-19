import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FINVERSE – The World of Practical Finance',
  description:
    "Don't Just Learn Finance. Experience It. FINVERSE: practical finance education, NISM Series XV Research Analyst prep, financial modelling, accounting lab, stock market simulator, business simulation game, quant, and AI finance tutor.",
  openGraph: {
    title: 'FINVERSE – The World of Practical Finance',
    description:
      "Don't Just Learn Finance. Experience It. Structured finance education from beginner to CFO and NISM certification level.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FINVERSE – The World of Practical Finance',
    description:
      "Don't Just Learn Finance. Experience It. Interactive curriculum, NISM Series XV CBT simulator, labs, and simulations.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
        />
      </head>
      <body
        className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900/40 dark:selection:text-blue-100"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
