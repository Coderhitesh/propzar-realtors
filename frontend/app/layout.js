import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/playfair-display/500-italic.css';
import '@fontsource-variable/manrope';
import './globals.css';
import { getSettings } from '@/lib/api';
import { SITE_URL } from '@/lib/config';

export async function generateMetadata() {
  const { seo, site } = await getSettings();
  const siteUrl = seo?.siteUrl || SITE_URL;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: seo?.siteTitle || 'Propzar Realtors', template: seo?.titleTemplate || '%s | Propzar Realtors' },
    description: seo?.defaultDescription,
    applicationName: site?.siteName || 'Propzar Realtors',
    robots: { index: seo?.robots?.index !== false, follow: seo?.robots?.follow !== false },
    verification: {
      google: site?.analytics?.googleSiteVerification || undefined,
      other: site?.analytics?.bingSiteVerification ? { 'msvalidate.01': site.analytics.bingSiteVerification } : undefined,
    },
    formatDetection: { telephone: true },
  };
}

export const viewport = {
  themeColor: '#5e0f24',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
