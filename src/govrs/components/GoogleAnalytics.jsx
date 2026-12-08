import { useEffect } from 'react';

const GoogleAnalytics = () => {
  useEffect(() => {
    const measurementId = window.env?.RAZZLE_GA4_CODE?.trim();
    if (!measurementId || document.getElementById('procergs-ga4')) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function () {
        window.dataLayer.push(arguments);
      };
    window.gtag('js', new Date());
    window.gtag('config', measurementId);

    const script = document.createElement('script');
    script.id = 'procergs-ga4';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }, []);

  return null;
};

export default GoogleAnalytics;
