import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';
import { ClientWalletProvider } from '@/components/providers/ClientWalletProvider';

export const metadata = {
  title: 'Tele-Pediatric Privacy Shield | Track 01: Private Payments',
  description: 'Privacy-protected pediatric payments using ShadowWire ZK proofs and USD1 stablecoin',
  authors: [{ name: 'Tele-Pediatric Team' }],
  keywords: ['pediatric', 'privacy', 'shadowwire', 'solana', 'zk-proofs', 'usd1', 'healthcare'],
  openGraph: {
    title: 'Tele-Pediatric Privacy Shield | Track 01: Private Payments',
    description: 'Privacy-protected pediatric payments using ShadowWire ZK proofs and USD1 stablecoin',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tele-Pediatric Privacy Shield | Track 01: Private Payments',
    description: 'Privacy-protected pediatric payments using ShadowWire ZK proofs and USD1 stablecoin',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ClientWalletProvider>
            {children}
            <Toaster />
          </ClientWalletProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
