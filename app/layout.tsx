// app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import { EntrepriseProvider } from './context/EntrepriseContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MadaReviews - Plateforme d\'avis Madagascar',
  description: 'Découvrez et partagez des avis sur les entreprises de Madagascar',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <Providers>
          <EntrepriseProvider>
            {children}
          </EntrepriseProvider>
        </Providers>
      </body>
    </html>
  );
}