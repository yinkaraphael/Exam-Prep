import type { Metadata, Viewport } from 'next';
import { Inter, Source_Sans_3 } from 'next/font/google';
import './globals.css';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const inter = Inter({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-source-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Li's exam prep",
  description:
    'Mobile-first exam study companion built around your exam timetable, with course material uploads, structured study guides, flashcards, and doc-to-mock-exam conversion.',
  openGraph: {
    title: "Li's exam prep",
    description:
      'Mobile-first exam study companion built around your exam timetable, with course material uploads, structured study guides, flashcards, and doc-to-mock-exam conversion.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Li's exam prep",
    description:
      'Mobile-first exam study companion built around your exam timetable, with course material uploads, structured study guides, flashcards, and doc-to-mock-exam conversion.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f7fc' },
    { media: '(prefers-color-scheme: dark)', color: '#0c1322' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${sourceSans.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-[#f4f7fc] text-[#0f1f3d] dark:bg-[#0c1322] dark:text-[#edf2fc] antialiased selection:bg-[#1d5fd6]/20 selection:text-[#0f1f3d] dark:selection:bg-[#3b82f6]/30 dark:selection:text-[#edf2fc]"
        suppressHydrationWarning
      >
        <ErrorBoundary>
          <FirebaseProvider>{children}</FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
