// Toggle between the regular IMDb page (www) and the IMDbPro page (Pro)
// for the same title or name.

(function () {
  const HOME = 'https://pro.imdb.com/name/nm2825198/';

  // Subpages to trim from the URL before switching sites.
  // Pro: one array for both titles and names, since they share subpages.
  const PRO_BAD_WORDS = [
    'about',
    'boxoffice',
    'clients',
    'connections',
    'contacts',
    'credits',
    'details',
    'filmmakers',
    'images',
    'public',
    'videos'
  ];
  // www: separate arrays for titles and names.
  const TITLE_BAD_WORDS = ['combined', 'filmmakers', 'fullcredits', 'reference', 'releaseinfo'];
  const NAME_BAD_WORDS = ['bio', 'mediaindex'];

  // Cut the URL at the last-occurring bad word, if any.
  function trimAtBadWord(url, words) {
    const bad = Math.max(...words.map((word) => url.indexOf(word)));
    return bad > 0 ? url.substring(0, bad) : url;
  }

  const parsed = new URL(window.location.href);
  // A clean version of the URL, without query params, hash, etc.
  let url = parsed.origin + parsed.pathname;

  // 1. If not on IMDb at all, go to the Pro home URL.
  if (url.indexOf('imdb.com') < 0) {
    window.location = HOME;
    return;
  }

  // 2. When on Pro, trim Pro-only subpages, then go to the www page.
  if (url.indexOf('https://pro.imdb.com') === 0) {
    // Photos and videos have different names on Pro than on www; handle them separately.
    let wwwSubpage = '';
    if (url.indexOf('/images') > 0) {
      wwwSubpage = 'mediaindex/';
    } else if (url.indexOf('/videos') > 0) {
      wwwSubpage = 'videogallery/';
    }
    // Trim the Pro-only subpages, then add the www subpage if needed.
    url = trimAtBadWord(url, PRO_BAD_WORDS) + wwwSubpage;
    window.location = url.replace('https://pro', 'https://www');
    return;
  }

  // 3. When on www, trim www-only subpages, then go to the Pro page.
  if (url.indexOf('title/tt') > 0) {
    url = trimAtBadWord(url, TITLE_BAD_WORDS);
  } else if (url.indexOf('name/nm') > 0) {
    url = trimAtBadWord(url, NAME_BAD_WORDS);
  }
  window.location = url.replace(/https:\/\/[a-z]+/, 'https://pro');
})();
