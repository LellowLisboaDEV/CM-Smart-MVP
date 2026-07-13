import type { ReactNode } from 'react';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppFloatingButton from '../components/WhatsAppFloatingButton';
import { CartProvider } from '../context/CartContext';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-space-grotesk',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-jetbrains-mono',
});

export const metadata = {
  title: 'CM Smart',
  description: 'E-commerce e assistência técnica para CM Smart em Prudentópolis',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-bg-dark text-text-primary font-inter antialiased">
        <div className="flex min-h-screen flex-col">
          <Header />
          <CartProvider>
            <main
              className="flex-1 px-4 py-6 sm:px-6 lg:px-8"
              style={{
                background:
                  'radial-gradient(ellipse 80% 40% at 15% 0%, rgba(255, 43, 61, 0.13) 0%, transparent 100%), #0A0A0C',
              }}
            >
              {children}
            </main>
          </CartProvider>
          <Footer />
          <WhatsAppFloatingButton />
        </div>
      </body>
    </html>
  );
}
