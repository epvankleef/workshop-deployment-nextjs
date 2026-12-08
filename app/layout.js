import './globals.css';

export const metadata = {
  title: 'Reactietijd-race',
  description: 'Hoe snel reageer jij? Tik zodra het vlak groen wordt.',
  icons: { icon: '/icon.svg' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#E9EEF3',
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
