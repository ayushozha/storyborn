import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Storyborn Studio',
  description: 'Live Storyborn cinematic world studio connected to the real voice and agent event stream.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
