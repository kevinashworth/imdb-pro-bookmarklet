// Characterization tests: these pin down how the bookmarklet behaves today.
// They run against both the readable source and the installed bookmarklet.
// Any intentional behavior change should update a test here first.

import { readFileSync } from 'node:fs';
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

describe('known drift between source and bookmarklet', () => {
  // The bookmarklet has a third width fallback (body.clientWidth) that the source lacks.
  const opts = { href: 'https://example.com/', innerWidth: 0, clientWidth: 0, bodyWidth: WIDE };

  it('source has no body.clientWidth fallback, so width 0 counts as narrow', () => {
    expect(run(loadSource(), opts)).toBe(HOME + NORMAL);
  });

  it('bookmarklet falls back to body.clientWidth', () => {
    expect(run(loadBookmarklet(), opts)).toBe(HOME);
  });
});
