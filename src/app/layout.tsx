import type { Metadata } from 'next';
import {
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { PerformanceInsights } from '@/components/performance-insights';
import { THEME_INIT_SCRIPT } from '@/components/theme-preference';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-newsreader',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://kompas.krystianfrydryk.pl'),
  title: 'Kompas — Wielki jednorazowy test kierunku i sensu życia',
  description:
    '48 szczegółowych pytań w 7 rozdziałach. 100% lokalnie w przeglądarce, open source (MIT). Na końcu dostajesz Kartę DNA i jeden Master Prompt do ChatGPT, Claude lub Gemini.',
  openGraph: {
    title: 'Kompas — Wielki test kierunku i sensu życia',
    description:
      'Zmapuj, co naprawdę daje Ci szczęście i czego masz unikać — a potem wklej gotowy Master Prompt do swojego ChatGPT, Claude lub Gemini.',
    url: 'https://kompas.krystianfrydryk.pl',
    siteName: 'Kompas',
    locale: 'pl_PL',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pl"
      suppressHydrationWarning
      className={`${newsreader.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-paper text-ink antialiased">
        {children}
        {process.env.VERCEL === '1' && <PerformanceInsights />}
      </body>
    </html>
  );
}
