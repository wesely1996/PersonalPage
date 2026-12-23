import { resolveUrls } from './resolve-urls';

const README =
  'https://raw.githubusercontent.com/me/app/refs/heads/main/README.md';

describe('resolveUrls', () => {
  it('points relative images at the raw files', () => {
    expect(resolveUrls('<img src="docs/a.png">', README)).toContain(
      'src="https://raw.githubusercontent.com/me/app/refs/heads/main/docs/a.png"'
    );
  });

  it('points relative links at the GitHub page, in a new tab', () => {
    const html = resolveUrls('<a href="docs/PLAN.md">Plan</a>', README);
    expect(html).toContain('href="https://github.com/me/app/blob/main/docs/PLAN.md"');
    expect(html).toContain('target="_blank"');
  });

  it('turns GitHub file pages used as images into the raw picture', () => {
    expect(
      resolveUrls('<img src="https://github.com/me/app/blob/main/a.png">', README)
    ).toContain('src="https://github.com/me/app/raw/main/a.png"');
  });

  it('leaves absolute addresses alone', () => {
    expect(resolveUrls('<img src="https://x.dev/a.png">', README)).toContain(
      'src="https://x.dev/a.png"'
    );
  });
});
