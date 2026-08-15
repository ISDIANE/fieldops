import './globals.css';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider } from '@/components/theme-provider';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  metadataBase: new URL('https://fied-ops.com'),
  title: 'FieldOps — Telecom O&M Work Order Management',
  description: 'Enterprise Telecom Field Operations & Maintenance Work Order Management Platform',
  openGraph: {
    title: 'FieldOps — Telecom O&M Work Order Management',
    description: 'Enterprise Telecom Field Operations & Maintenance Work Order Management Platform',
    url: 'https://fied-ops.com',
    siteName: 'FieldOps',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FieldOps — Telecom O&M Work Order Management',
    description: 'Enterprise Telecom Field Operations & Maintenance Work Order Management Platform',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
