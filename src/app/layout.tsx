import type { Metadata } from 'next';
import { Lora, Open_Sans } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { BottomNav } from '@/components/bottom-nav';

const lora = Lora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-lora',
});

const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
});

export const metadata: Metadata = {
  title: 'Madhuram',
  description: 'Welcome to Madhuram',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("dark", lora.variable, openSans.variable)} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/logo.png" sizes="any" />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')} suppressHydrationWarning>
        <FirebaseClientProvider>
          <div className="relative flex min-h-screen flex-col">
            <main className="flex-grow pb-14 md:pb-0">{children}</main>
            <BottomNav />
          </div>
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
