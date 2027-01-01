import { useEffect } from 'react';
import { SITE_CONFIG } from '@/data/siteConfig';

interface DocumentMetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  structuredData?: Record<string, unknown>;
}

const setMetaTag = (attr: 'name' | 'property', key: string, content: string): void => {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export const useDocumentTitle = ({
  title,
  description,
  canonicalPath = '/',
  structuredData,
}: DocumentMetaOptions): void => {
  useEffect(() => {
    const fullTitle = title.includes('RankAstra') ? title : `${title} | RankAstra – The Aspirant’s Edge`;
    document.title = fullTitle;

    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);

    const baseUrl = SITE_CONFIG.brand.siteUrl.replace(/\/+$/, '');
    const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = `${baseUrl}${normalizedPath}`;

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    setMetaTag('property', 'og:url', canonicalUrl);

    const existingScript = document.getElementById('rankastra-structured-data');
    if (structuredData) {
      const script = existingScript || document.createElement('script');
      script.id = 'rankastra-structured-data';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(structuredData);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, structuredData]);
};
