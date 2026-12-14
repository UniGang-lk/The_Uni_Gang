import { Helmet } from 'react-helmet-async';

const DEFAULT_SEO_ORIGIN = 'https://unigang.lk';
export const DEFAULT_SEO_IMAGE = `${DEFAULT_SEO_ORIGIN}/assets/logoImage.jpg`;

/**
 * Resolves an image source into a crawlable absolute HTTP(S) URL for Open Graph,
 * Twitter cards, and Schema.org JSON-LD (Google Search Console rejects empty or
 * Base64 `data:` URIs in Product/Merchant listings structured data).
 */
export const toCrawlableImageUrl = (src?: string | null, apiOrigin?: string): string => {
  if (!src || typeof src !== 'string') return DEFAULT_SEO_IMAGE;
  const trimmed = src.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return DEFAULT_SEO_IMAGE;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = (
    trimmed.startsWith('/uploads') && apiOrigin
      ? apiOrigin
      : (typeof window !== 'undefined' && window.location.origin.startsWith('http')
          ? window.location.origin
          : DEFAULT_SEO_ORIGIN)
  ).replace(/\/+$/, '');
  return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

interface SEOProps {
  title: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  schemaData?: Record<string, any>;
}

const SEO = ({
  title,
  description = "The ultimate platform for Sri Lankan university undergraduates. Discover student annexes & boarding places, campus events, Hustle Hub student marketplace, articles, and student matchmaking.",
  keywords = "the uni gang, student accommodation, university annex, campus events, hustle hub marketplace, student matchmaking, boarding places sri lanka, colombo, peradeniya, moratuwa, japura, kelaniya",
  image = "/assets/logoImage.jpg",
  url = typeof window !== 'undefined' ? window.location.href : DEFAULT_SEO_ORIGIN,
  schemaData
}: SEOProps) => {
  const siteTitle = "The Uni Gang";
  const fullTitle = title === siteTitle ? title : `${title} | ${siteTitle}`;
  const absoluteImage = toCrawlableImageUrl(image);

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="google-site-verification" content="W4NtoyD15d0At3uM7Q7IfY6vfT45nOmv0mSOIXEW9dQ" />

      {/* Open Graph / Facebook / WhatsApp */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={absoluteImage} />
      <meta property="og:site_name" content={siteTitle} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={absoluteImage} />

      {/* 🚀 Google Rich Snippets (Schema.org JSON-LD) */}
      {schemaData && (
        <script type="application/ld+json">
          {JSON.stringify(schemaData)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
