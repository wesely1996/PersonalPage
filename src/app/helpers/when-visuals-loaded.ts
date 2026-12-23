const URL_PATTERN = /url\("?([^")]+)"?\)/g;

/**
 * Resolves once the fonts, images and CSS background or mask pictures used
 * inside `root` have finished loading. Broken files count as finished, and
 * `limitMs` caps the wait so one slow file cannot hold a page back.
 */
export async function whenVisualsLoaded(
  root: Element,
  limitMs = 8000
): Promise<void> {
  const pending: Promise<unknown>[] = [document.fonts.ready];
  const cssUrls = new Set<string>();

  for (const el of Array.from(root.querySelectorAll('*'))) {
    if (el instanceof HTMLImageElement) {
      el.loading = 'eager'; // A hidden lazy image would never start loading
      if (!el.complete) {
        pending.push(settled(el));
      }
    }
    const style = getComputedStyle(el);
    for (const value of [style.backgroundImage, style.maskImage]) {
      for (const [, url] of (value ?? '').matchAll(URL_PATTERN)) {
        cssUrls.add(url);
      }
    }
  }

  for (const url of cssUrls) {
    const image = new Image();
    pending.push(settled(image));
    image.src = url;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise((resolve) => (timer = setTimeout(resolve, limitMs)));
  await Promise.race([Promise.all(pending), limit]);
  clearTimeout(timer);
}

function settled(image: HTMLImageElement): Promise<unknown> {
  return new Promise((resolve) => {
    image.addEventListener('load', resolve, { once: true });
    image.addEventListener('error', resolve, { once: true });
  });
}
