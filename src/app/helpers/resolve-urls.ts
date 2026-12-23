/**
 * Rewrites the relative addresses in rendered markdown so they point at the
 * place the markdown came from. Links open in a new tab, keeping the app open.
 */
export function resolveUrls(html: string, sourceUrl: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  for (const img of Array.from(doc.querySelectorAll('img[src]'))) {
    const src = resolve(img.getAttribute('src')!, sourceUrl);
    // GitHub's file page is HTML; the picture itself is under /raw/.
    img.setAttribute(
      'src',
      src.replace(/^(https:\/\/github\.com\/[^/]+\/[^/]+)\/blob\//, '$1/raw/')
    );
  }

  const linkBase = githubPage(sourceUrl);
  for (const link of Array.from(doc.querySelectorAll('a[href]'))) {
    const href = link.getAttribute('href')!;
    link.setAttribute('href', resolve(href, linkBase));
    link.setAttribute('target', '_blank');
  }
  return doc.body.innerHTML;
}

function resolve(url: string, base: string): string {
  try {
    return new URL(url, base).href;
  } catch {
    return url;
  }
}

/** Raw GitHub files show as plain text, so links go to the normal page. */
function githubPage(url: string): string {
  return url.replace(
    /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/refs\/heads\/([^/]+)\//,
    'https://github.com/$1/$2/blob/$3/'
  );
}
