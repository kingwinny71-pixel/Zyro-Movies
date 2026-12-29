import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description: string;
  noIndex?: boolean;
}

const DEFAULT_TITLE = 'ZYRO MOVIES — Stream Curated Cinema & Watchlists';
const DEFAULT_DESCRIPTION =
  'Stream authorized cinema in high definition, sync your personal watchlist across devices, and pick up right where you left off on ZYRO MOVIES.';

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function PageMeta({ title, description, noIndex = false }: PageMetaProps) {
  useEffect(() => {
    const fullTitle = title.includes('ZYRO MOVIES') ? title : `${title} | ZYRO MOVIES`;
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    document.title = fullTitle;
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    setCanonicalLink(canonicalUrl);

    return () => {
      document.title = DEFAULT_TITLE;
      setMetaTag('meta[name="description"]', 'name', 'description', DEFAULT_DESCRIPTION);
    };
  }, [title, description, noIndex]);

  return null;
}
