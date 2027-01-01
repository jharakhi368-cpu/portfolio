import type { Metadata, Viewport } from 'next';
import './portfolio.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: 'Avinash — Business, Technology, Things Built',
    template: '%s — Avinash',
  },
  description:
    'Avinash is an independent entrepreneur and digital builder working across content operations, digital products, automation and AI.',
  applicationName: 'Avinash — Portfolio',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#080909',
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <head>
        {/* Marks that scripting is on, so scroll-reveal hidden states apply.
            If the page never hydrates, the watchdog removes it and all
            content stays visible. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var r=document.documentElement;r.classList.add('pf-js');setTimeout(function(){if(!window.__pfReady)r.classList.remove('pf-js')},3500)})();",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
