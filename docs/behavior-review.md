# Behavior review

Checks that each rule in `src/imdb-pro.js` still matches how IMDb and IMDbPro behave. Every rule is pinned by a test in `test/imdb-pro.test.js`. To change a rule, update its test first, then the source, then run `npm run build`.

- **Sample IDs:** title `tt0997122`, name `nm0005683`.
- **Status:** ✅ correct or fixed · 🔧 change needed · ❌ rule removed · ❓ not yet checked
- **Per item:** fill in **Observed**, then **Fix** (or "none"), and update the status.

## 1. Desktop parameter and width

### 1.1 ❌ Narrow windows get `?site_preference=normal` on Pro URLs

- **Try:** www title page → Pro, in a narrow window or on a phone.
- **Observed:** Dec 2026: no difference. iPhone and iPad aren't pushed to the app without it.
- **Fix:** removed in v3.0.0.

### 1.2 ❌ Breakpoint is 400px

- **Observed:** Dec 2026: width no longer matters.
- **Fix:** removed in v3.0.0.

### 1.3 ❌ Width falls back `innerWidth` → `documentElement.clientWidth` → `body.clientWidth`

- **Observed:** Dec 2026: width no longer matters.
- **Fix:** removed in v3.0.0.

### 1.4 ❌ Parameter never added going Pro → www

- **Observed:** Dec 2026: moot without the parameter.
- **Fix:** removed in v3.0.0.

## 2. IMDbPro → IMDb

For each word: does the Pro subpage exist, and does the same www URL 404? If www has the page, keep it instead of trimming.

When signed in to IMDb, www may redirect title pages to `…/reference/`. That's IMDb's own account preference, not the bookmarklet.

### 2.1 ✅ Trim `boxoffice`

- **Try:** `https://pro.imdb.com/title/tt0997122/boxoffice`
- **Observed:** Dec 2026: lands on the www title page.
- **Fix:** none.

### 2.2 ✅ Trim `details`

- **Try:** `https://pro.imdb.com/title/tt0997122/details`
- **Observed:** Dec 2026: lands on the www title page.
- **Fix:** none.

### 2.3 ✅ Trim `filmmakers`

- **Try:** `https://pro.imdb.com/title/tt0997122/filmmakers`
- **Observed:** Dec 2026: lands on the www title page.
- **Fix:** none.

### 2.4 ✅ Map `images` → `mediaindex`

- **Try:** `https://pro.imdb.com/title/tt0997122/images`
- **Observed:** Dec 2026: lands on the www title page; www `/mediaindex/` is the better destination.
- **Fix:** `…/images/…` → www `…/mediaindex/`, title and name pages.

### 2.5 ✅ Trim `public`

- **Observed:** Dec 2026: when signed out, Pro redirects name pages (not title pages) to `…/name/nm…/public/`.
- **Fix:** added to the Pro trim list in v3.0.0.

### 2.6 ✅ Map `videos` → `videogallery`

- **Try:** `https://pro.imdb.com/title/tt0997122/videos`
- **Observed:** Dec 2026: lands on the www title page; www `/videogallery/` is the better destination.
- **Fix:** `…/videos/…` → www `…/videogallery/`, title and name pages.

### 2.7 ✅ Other Pro name-page tabs

- **Try:** each tab on `https://pro.imdb.com/name/nm0005683/`.
- **Observed:** Dec 2026, www equivalents of the nine tabs:
  - main page, `news`: exist on www.
  - `images`, `videos`: see 2.4 and 2.6.
  - `about`, `clients`, `connections`, `contacts`, `credits`: 404 on www.
- **Fix:** trim `about`, `clients`, `connections`, `contacts`, `credits`; keep `news`.

### 2.8 ✅ Other Pro pages go to www unchanged

- **Try:** `https://pro.imdb.com/company/co0000001/`
- **Observed:** Dec 2026: no www page, but www shows a relevant search page.
- **Fix:** none.

## 3. IMDb → IMDbPro

For each word: does Pro have its own version of the page? If so, keep it instead of trimming.

### 3.1 ❓ Title: trim `combined`

- **Try:** `https://www.imdb.com/title/tt0997122/combined` (legacy; does www still serve or redirect it?)
- **Observed:**

### 3.2 ❓ Title: trim `filmmakers`

- **Try:** `https://www.imdb.com/title/tt0997122/filmmakers`
- **Observed:**

### 3.3 ❓ Title: trim `fullcredits`

- **Try:** `https://www.imdb.com/title/tt0997122/fullcredits`
- **Observed:**

### 3.4 ❓ Title: trim `reference`

- **Try:** `https://www.imdb.com/title/tt0997122/reference`
- **Observed:**

### 3.5 ❓ Title: trim `releaseinfo`

- **Try:** `https://www.imdb.com/title/tt0997122/releaseinfo`
- **Observed:**

### 3.6 ❓ Title: other subpages are kept

- **Try:** `ratings`, `awards`, `trivia`, `plotsummary`, `parentalguide` on a www title page. Which 404 on Pro?
- **Observed:**

### 3.7 ❓ Name: trim `bio`

- **Try:** `https://www.imdb.com/name/nm0005683/bio`
- **Observed:**

### 3.8 ❓ `mediaindex`: trim, or map → `images` (reverse of 2.4)

- **Try:** `https://www.imdb.com/name/nm0005683/mediaindex` and `https://www.imdb.com/title/tt0997122/mediaindex`
- **Now:** name pages trim to the Pro name page; title pages keep `/mediaindex/`, which may 404 on Pro.
- **Question:** should both go to Pro `…/images/` instead?
- **Observed:**

### 3.9 ❓ Name: other subpages kept

- **Try:** `awards`, `otherworks`, `videogallery` on a www name page. Which 404 on Pro?
- **Observed:**

### 3.10 ❓ Other www pages go to Pro unchanged

- **Try:** `/chart/top/`, a `/list/ls…`, a `/company/co…`, a `/search/…` page. Which exist on Pro? Should the rest go to the Pro home page?
- **Observed:**

### 3.11 ✅ Other subdomains go to Pro

- **Try:** `https://m.imdb.com/title/tt0997122/`
- **Observed:** Dec 2026: IMDb no longer uses `m.imdb.com`.
- **Fix:** none. The host rewrite is generic (any subdomain → `pro`); the test stays.

## 4. Matching quirks

Decisions, not browser checks. Current behavior is pinned in tests.

### 4.1 ❓ `imdb.com` matches anywhere in the URL, not just the host

- **Example:** `https://www.google.com/search/imdb.com` → `https://pro.google.com/search/imdb.com`
- **Question:** match the host (`imdb.com` or `*.imdb.com`) instead?
- **Decision:**

### 4.2 ❓ `http://` IMDb URLs are left unchanged

- **Example:** `http://www.imdb.com/title/tt0997122/` → no change. Probably moot if IMDb always redirects to https.
- **Decision:**

### 4.3 ❓ Words match anywhere in the URL; the last match wins

- **Example:** a subpage whose name contains `bio`.
- **Question:** match whole path segments instead?
- **Decision:**

### 4.4 ❓ Localized paths

- **Example:** `https://www.imdb.com/de/title/tt0997122/`, if such paths exist.
- **Question:** does IMDb use language prefixes, and does Pro accept them?
- **Decision:**

## 5. Other

### 5.1 ❓ Home fallback is `https://pro.imdb.com/name/nm2825198/`

- **Question:** keep it hard-coded, or point it elsewhere?
- **Decision:**

### 5.2 ✅ Signed-out Pro title pages

- **Observed:** Dec 2026: no redirect (the `/public/` redirect is name pages only).
- **Fix:** none.
