// Characterization tests: these pin down how the bookmarklet behaves today.
// They run against both the readable source and the installed bookmarklet.
// Any intentional behavior change should update a test here first.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

const WIDE = 1200;
const NARROW = 375;
const HOME = 'https://pro.imdb.com/name/nm2825198/';
const NORMAL = '?site_preference=normal';

function loadSource() {
  return readFileSync(new URL('../src/imdb-pro.js', import.meta.url), 'utf8');
}

function loadBookmarklet() {
  const raw = readFileSync(new URL('../src/bookmarklet', import.meta.url), 'utf8').trim();
  return decodeURIComponent(raw.replace(/^javascript:/, ''));
}

// Run the script in a fake browser and return what it assigned to window.location.
function run(code, { href, innerWidth = WIDE, clientWidth = 0, bodyWidth = 0 }) {
  const body = { clientWidth: bodyWidth };
  const context = {
    URL,
    window: { innerWidth, location: { href } },
    document: {
      documentElement: { clientWidth },
      getElementsByTagName: (tag) => (tag === 'body' ? [body] : [])
    }
  };
  vm.runInNewContext(code, context);
  return context.window.location;
}

const targets = [
  ['source', loadSource()],
  ['bookmarklet', loadBookmarklet()]
];

describe.each(targets)('%s', (_name, code) => {
  const go = (href, opts = {}) => run(code, { href, ...opts });

  describe('1. not on IMDb', () => {
    it('goes to the Pro home page', () => {
      expect(go('https://example.com/some/page?q=1#x')).toBe(HOME);
    });

    it('adds site_preference=normal when narrow', () => {
      expect(go('https://example.com/', { innerWidth: NARROW })).toBe(HOME + NORMAL);
    });

    it('treats exactly 400px as wide', () => {
      expect(go('https://example.com/', { innerWidth: 400 })).toBe(HOME);
      expect(go('https://example.com/', { innerWidth: 399 })).toBe(HOME + NORMAL);
    });
  });

  describe('2. on IMDbPro, goes to regular IMDb', () => {
    it.each(['boxoffice', 'details', 'filmmakers', 'images', 'videos'])(
      'trims the Pro-only subpage "%s"',
      (word) => {
        expect(go(`https://pro.imdb.com/title/tt0111161/${word}/`)).toBe(
          'https://www.imdb.com/title/tt0111161/'
        );
      }
    );

    it('keeps a name page as-is', () => {
      expect(go('https://pro.imdb.com/name/nm0000151/')).toBe(
        'https://www.imdb.com/name/nm0000151/'
      );
    });

    it('trims the logged-out "public" name page', () => {
      // When logged out, IMDbPro redirects name pages to .../public/
      expect(go('https://pro.imdb.com/name/nm0000151/public/')).toBe(
        'https://www.imdb.com/name/nm0000151/'
      );
      expect(go('https://pro.imdb.com/name/nm0000151/public?ref_=x')).toBe(
        'https://www.imdb.com/name/nm0000151/'
      );
    });

    it('strips query string and hash', () => {
      expect(go('https://pro.imdb.com/title/tt0111161/?ref_=abc#top')).toBe(
        'https://www.imdb.com/title/tt0111161/'
      );
    });

    it('never adds site_preference, even when narrow', () => {
      expect(go('https://pro.imdb.com/title/tt0111161/', { innerWidth: NARROW })).toBe(
        'https://www.imdb.com/title/tt0111161/'
      );
    });

    it('sends other Pro pages (e.g. company) to www unchanged', () => {
      // current behavior, see behavior review: page may not exist on www
      expect(go('https://pro.imdb.com/company/co0000001/')).toBe(
        'https://www.imdb.com/company/co0000001/'
      );
    });
  });

  describe('3. on regular IMDb, goes to IMDbPro', () => {
    it.each(['combined', 'filmmakers', 'fullcredits', 'reference', 'releaseinfo'])(
      'trims the title subpage "%s"',
      (word) => {
        expect(go(`https://www.imdb.com/title/tt0111161/${word}/`)).toBe(
          'https://pro.imdb.com/title/tt0111161/'
        );
      }
    );

    it('keeps other title subpages', () => {
      expect(go('https://www.imdb.com/title/tt0111161/ratings/')).toBe(
        'https://pro.imdb.com/title/tt0111161/ratings/'
      );
    });

    it.each(['bio', 'mediaindex'])('trims the name subpage "%s"', (word) => {
      expect(go(`https://www.imdb.com/name/nm0000151/${word}/`)).toBe(
        'https://pro.imdb.com/name/nm0000151/'
      );
    });

    it('does not apply title bad words to name pages', () => {
      expect(go('https://www.imdb.com/name/nm0000151/releaseinfo/')).toBe(
        'https://pro.imdb.com/name/nm0000151/releaseinfo/'
      );
    });

    it('strips query string and hash', () => {
      expect(go('https://www.imdb.com/title/tt0111161/?ref_=nv_sr_1#cast')).toBe(
        'https://pro.imdb.com/title/tt0111161/'
      );
    });

    it('adds site_preference=normal when narrow', () => {
      expect(go('https://www.imdb.com/title/tt0111161/fullcredits', { innerWidth: NARROW })).toBe(
        'https://pro.imdb.com/title/tt0111161/' + NORMAL
      );
    });

    it('handles the mobile site', () => {
      expect(go('https://m.imdb.com/title/tt0111161/')).toBe(
        'https://pro.imdb.com/title/tt0111161/'
      );
    });

    it('sends other IMDb pages to Pro unchanged', () => {
      expect(go('https://www.imdb.com/chart/top/')).toBe('https://pro.imdb.com/chart/top/');
    });
  });

  describe('width detection', () => {
    it('falls back to documentElement.clientWidth when innerWidth is 0', () => {
      expect(go('https://example.com/', { innerWidth: 0, clientWidth: NARROW })).toBe(
        HOME + NORMAL
      );
      expect(go('https://example.com/', { innerWidth: 0, clientWidth: WIDE })).toBe(HOME);
    });

    it('falls back to body.clientWidth when the others are 0', () => {
      expect(go('https://example.com/', { innerWidth: 0, clientWidth: 0, bodyWidth: WIDE })).toBe(
        HOME
      );
      expect(go('https://example.com/', { innerWidth: 0, clientWidth: 0, bodyWidth: NARROW })).toBe(
        HOME + NORMAL
      );
    });

    it('treats all-zero widths as narrow', () => {
      expect(go('https://example.com/', { innerWidth: 0, clientWidth: 0, bodyWidth: 0 })).toBe(
        HOME + NORMAL
      );
    });
  });

  describe('quirks (current behavior, see behavior review)', () => {
    it('matches "imdb.com" anywhere in the URL, not just the host', () => {
      expect(go('https://www.google.com/search/imdb.com')).toBe(
        'https://pro.google.com/search/imdb.com'
      );
    });

    it('leaves http:// IMDb URLs unchanged', () => {
      expect(go('http://www.imdb.com/title/tt0111161/')).toBe(
        'http://www.imdb.com/title/tt0111161/'
      );
    });
  });
});

describe('build', () => {
  it('src/bookmarklet is up to date with src/imdb-pro.js (run `npm run build`)', () => {
    const root = fileURLToPath(new URL('..', import.meta.url));
    // Call the script directly; see README "Building" for why not the bin.
    const built = execFileSync(
      process.execPath,
      [
        'node_modules/make-bookmarklet/src/make-bookmarklet.js',
        'src/imdb-pro.js',
        '--no-clipboard'
      ],
      { cwd: root, encoding: 'utf8' }
    );
    expect(built.trim()).not.toBe('');
    expect(readFileSync(new URL('../src/bookmarklet', import.meta.url), 'utf8')).toBe(built);
  });
});
