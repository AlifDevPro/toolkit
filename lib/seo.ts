/** SEO constants for DIU Toolkit - MUST be absolute URL for social sharing
 * For production: set NEXT_PUBLIC_SITE_URL to your domain (e.g. https://diutoolkit.com)
 * On Vercel, VERCEL_URL is auto-set if NEXT_PUBLIC_SITE_URL is not defined
 */
function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "https://diutoolkit.com";
}
export const siteUrl = getSiteUrl();
export const brandColor = "#4f39f6";

export const defaultKeywords =
  "DIU toolkit, DIU cover page, Daffodil International University cover page generator, Daffodil International University toolkit, DIU assignment, DIU PDF tools, DIU student tools";
