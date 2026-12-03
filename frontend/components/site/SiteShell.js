import Script from 'next/script';
import Header from './Header';
import Footer from './Footer';
import ContactDock from './ContactDock';
import EnquiryProvider from './EnquiryProvider';
import JsonLd from './JsonLd';
import { getSettings, getCategories, getLandingPages } from '@/lib/api';
import { organizationSchema } from '@/lib/schema';

export default async function SiteShell({ children }) {
  const [{ site, seo }, categories, landing] = await Promise.all([getSettings(), getCategories(), getLandingPages()]);
  const ga = site.analytics?.gaMeasurementId;
  const gtm = site.analytics?.gtmId;

  return (
    <EnquiryProvider>
      <a href="#main" className="sr-only z-[100] bg-wine-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Header site={site} transparentOnTop />
      <main id="main">{children}</main>
      <Footer site={site} categories={categories} landing={landing} />
      <ContactDock phone={site.contact?.phone} whatsapp={site.contact?.whatsapp} whatsappMessage={site.contact?.whatsappMessage} />
      <JsonLd data={organizationSchema(site, seo)} />

      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}
    </EnquiryProvider>
  );
}
