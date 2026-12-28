import type { Metadata } from 'next';
import { DM_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { PreferencesProvider } from '@/components/providers/PreferencesProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { CompareTray } from '@/components/layout/CompareTray';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Kshetra — Gujarat Property Marketplace',
    template: '%s | Kshetra',
  },
  description:
    'Discover residential homes, commercial spaces, industrial warehouses, plots, and new projects across Vadodara, Ahmedabad, Surat, Rajkot, and Gujarat.',
  openGraph: {
    title: 'Kshetra — Gujarat Property Marketplace',
    description:
      'Search-first Gujarat property marketplace prototype covering buying, renting, commercial, industrial, projects, and practical calculators.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kshetra — Gujarat Property Marketplace',
    description:
      'Search-first Gujarat property marketplace prototype covering buying, renting, commercial, industrial, projects, and practical calculators.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${dmSans.variable} ${plusJakarta.variable}`}>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#263445]">
        <PreferencesProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <CompareTray />
        </PreferencesProvider>
      </body>
    </html>
  );
}
