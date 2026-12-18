import './globals.css';
import { Fraunces, Nunito, Caveat } from 'next/font/google';
import Providers from './providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FeedbackButton from '@/components/FeedbackButton';

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Nunito({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const hand = Caveat({ subsets: ['latin'], variable: '--font-hand', display: 'swap' });

export const metadata = {
  title: 'Thesis Circus | UITS thesis and project hub',
  description: 'Submit, share and rate university thesis papers and projects.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${hand.variable}`}>
      <body>
        <Providers>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <FeedbackButton />
        </Providers>
      </body>
    </html>
  );
}
