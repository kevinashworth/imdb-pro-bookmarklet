// Toggle between the regular IMDb page and the IMDbPro page for the same title or name.
// Narrow windows get ?site_preference=normal to request the desktop version.
// Note: site_preference can only be used on Pro URLs.

(function () {
  const HOME = 'https://pro.imdb.com/name/nm2825198/';
  const NARROW_BREAKPOINT = 400;
  const DESKTOP_PARAM = '?site_preference=normal';

  // Subpages to trim from the URL before switching sites.
  const PRO_BAD_WORDS = ['boxoffice', 'details', 'filmmakers', 'images', 'public', 'videos'];
  const TITLE_BAD_WORDS = ['combined', 'filmmakers', 'fullcredits', 'reference', 'releaseinfo'];
  const NAME_BAD_WORDS = ['bio', 'mediaindex'];

  // Cut the URL at the last-occurring bad word, if any.
  function trimAtBadWord(url, words) {
    const bad = Math.max(...words.map((word) => url.indexOf(word)));
    return bad > 0 ? url.substring(0, bad) : url;
  }

  const width =
    window.innerWidth ||
    document.documentElement.clientWidth ||
    document.getElementsByTagName('body')[0].clientWidth;
  const isNarrow = width < NARROW_BREAKPOINT;
  const parsed = new URL(window.location.href);
  // A clean version of the URL, without query params, hash, etc.
  let url = parsed.origin + parsed.pathname;

  // 1. If not on IMDb at all, go to the IMDbPro home URL.
  if (url.indexOf('imdb.com') < 0) {
    window.location = isNarrow ? HOME + DESKTOP_PARAM : HOME;
    return;
  }

  // 2. When on IMDbPro, trim Pro-only subpages, then go to the regular IMDb page.
  if (url.indexOf('https://pro.imdb.com') === 0) {
    url = trimAtBadWord(url, PRO_BAD_WORDS);
    window.location = url.replace('https://pro', 'https://www');
    return;
  }

  // 3. When on regular IMDb, trim subpages, then go to the IMDbPro page.
  if (url.indexOf('title/tt') > 0) {
    url = trimAtBadWord(url, TITLE_BAD_WORDS);
  } else if (url.indexOf('name/nm') > 0) {
    url = trimAtBadWord(url, NAME_BAD_WORDS);
  }
  if (isNarrow) {
    url += DESKTOP_PARAM;
  }
  window.location = url.replace(/https:\/\/[a-z]+/, 'https://pro');
})();
