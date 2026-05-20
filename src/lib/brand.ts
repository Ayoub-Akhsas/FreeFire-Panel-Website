/** Cache-busted brand logo (version from logo file mtime via next.config env). */
export const brandLogoSrc = `/logo-v2.png?v=${process.env.NEXT_PUBLIC_LOGO_VERSION ?? "0"}`;

export const brandFaviconSrc = `/favicon.png?v=${process.env.NEXT_PUBLIC_LOGO_VERSION ?? "0"}`;

export const BRAND_LOGO_ALT = "Prime Storm";
