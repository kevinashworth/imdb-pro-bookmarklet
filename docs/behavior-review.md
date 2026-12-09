# Behavior review

A checklist for confirming that each rule in `src/imdb-pro.js` still matches how IMDb and IMDbPro behave. Each rule is pinned by a test in `test/imdb-pro.test.js`. To change a rule, update its test first, then the source, then run `npm run build`.

Sample IDs: title `tt0111161`, name `nm0000151`.

Status markers: ✅ still correct · 🔧 change needed · ❌ rule obsolete (remove) · ❓ not yet checked

For each item, fill in **Observed** and update the status in the heading.

## 1. Desktop parameter and width

### 1.1 ❌ Narrow windows get `?site_preference=normal` on Pro URLs

- **Try:** in a narrow window or on a phone, go from a www title page to Pro with the bookmarklet.
- **Check:** without the parameter, does Pro still force a mobile or app page? With it, do you get the desktop page?
- **Observed:** December 2026: `site_preference` no longer seems to make a difference. Checked on iPhone and iPad: no push to the mobile app without it.

### 1.2 ❌ The breakpoint is 400px

- **Try:** widths just under and over 400px, and around 768px.
- **Check:** is 400 still the width where Pro changes behavior?
- **Observed:** December 2026: no need to account for browser width anymore.

### 1.3 ❌ Width falls back from `innerWidth` to `documentElement.clientWidth` to `body.clientWidth`

- **Check:** is there any browser where `innerWidth` is 0? If not, simplify to `innerWidth` alone.
- **Observed:** December 2026: no need to account for browser width anymore.

### 1.4 ❌ The parameter is never added going Pro → www

- **Try:** in a narrow window, go from a Pro page to www with the bookmarklet.
- **Check:** is www fine on narrow windows without it?
- **Observed:** December 2026: `site_preference` no longer seems to make a difference. Moot once the parameter is removed.

## 2. IMDbPro → IMDb (trimmed subpages)

For each trimmed word, check two things: does the Pro subpage still exist, and does the matching www URL 404? If www now has the page, stop trimming that word.

### 2.1 ❓ Trim `boxoffice`

- **Try:** `https://pro.imdb.com/title/tt0111161/boxoffice`
- **Observed:**

### 2.2 ❓ Trim `details`

- **Try:** `https://pro.imdb.com/title/tt0111161/details`
- **Observed:**

### 2.3 ❓ Trim `filmmakers`

- **Try:** `https://pro.imdb.com/title/tt0111161/filmmakers`
- **Observed:**

### 2.4 ❓ Trim `images`

- **Try:** `https://pro.imdb.com/title/tt0111161/images`
- **Check:** also, would www `/mediaindex` be the better destination?
- **Observed:**

### 2.5 ✅ Trim `public` (fixed)

- **Found:** December 2026. When logged out, Pro redirects name pages to `…/name/nm…/public/`. This happens on name pages only.
- **Fix:** `public` added to the Pro trim list.

### 2.6 ❓ Trim `videos`

- **Try:** `https://pro.imdb.com/title/tt0111161/videos`
- **Observed:**

### 2.7 ❓ New Pro-only subpages

- **Try:** browse the tabs on Pro title and name pages (e.g. contacts, news, clients, representation).
- **Check:** list any whose www equivalent 404s. Each one needs trimming.
- **Observed:**

### 2.8 ❓ Other Pro pages go to www unchanged

- **Try:** `https://pro.imdb.com/company/co0000001/`
- **Check:** does the www page exist? If not, should the bookmarklet go to the www home page, or do nothing?
- **Observed:**

## 3. IMDb → IMDbPro (trimmed subpages)

For each trimmed word, check whether Pro now has its own version of the page. If it does, keep the subpage instead of trimming it.

### 3.1 ❓ Title: trim `combined`

- **Try:** `https://www.imdb.com/title/tt0111161/combined`
- **Check:** this is a legacy URL. Does www still serve it, or redirect?
- **Observed:**

### 3.2 ❓ Title: trim `filmmakers`

- **Try:** `https://www.imdb.com/title/tt0111161/filmmakers`
- **Check:** does it exist on www? On Pro?
- **Observed:**

### 3.3 ❓ Title: trim `fullcredits`

- **Try:** `https://www.imdb.com/title/tt0111161/fullcredits`
- **Observed:**

### 3.4 ❓ Title: trim `reference`

- **Try:** `https://www.imdb.com/title/tt0111161/reference`
- **Observed:**

### 3.5 ❓ Title: trim `releaseinfo`

- **Try:** `https://www.imdb.com/title/tt0111161/releaseinfo`
- **Observed:**

### 3.6 ❓ Title: other subpages are kept

- **Try:** `/ratings`, `/awards`, `/trivia`, `/plotsummary`, `/parentalguide` on a www title page.
- **Check:** which of these 404 on Pro? Each one needs trimming.
- **Observed:**

### 3.7 ❓ Name: trim `bio`

- **Try:** `https://www.imdb.com/name/nm0000151/bio`
- **Observed:**

### 3.8 ❓ Name: trim `mediaindex`

- **Try:** `https://www.imdb.com/name/nm0000151/mediaindex`
- **Observed:**

### 3.9 ❓ Name: other subpages are kept

- **Try:** `/awards`, `/otherworks` on a www name page.
- **Check:** which of these 404 on Pro?
- **Observed:**

### 3.10 ❓ Other www pages go to Pro unchanged

- **Try:** `https://www.imdb.com/chart/top/`, a `/list/ls…` page, a `/company/co…` page, a `/search/…` page.
- **Check:** which exist on Pro? Should the rest go to the Pro home page instead?
- **Observed:**

### 3.11 ✅ Mobile site goes to Pro

- **Try:** `https://m.imdb.com/title/tt0111161/`
- **Check:** does `m.imdb.com` still exist, or does it redirect to www now?
- **Observed:** December 2026: IMDb no longer seems to use `m.imdb.com`. The host rewrite is generic (any subdomain → `pro`), so no code depends on it; the test stays as harmless coverage of subdomain handling.

## 4. Matching quirks (pinned in tests as current behavior)

These are decisions rather than browser checks.

### 4.1 ❓ `imdb.com` is matched anywhere in the URL, not just the host

- **Example:** `https://www.google.com/search/imdb.com` → `https://pro.google.com/search/imdb.com`
- **Question:** match the host instead (`imdb.com` or any `*.imdb.com`)?
- **Decision:**

### 4.2 ❓ `http://` IMDb URLs are left unchanged, so the bookmarklet does nothing

- **Example:** `http://www.imdb.com/title/tt0111161/`
- **Question:** does IMDb still serve http, or redirect to https before you could click? Probably moot.
- **Decision:**

### 4.3 ❓ Subpage words match anywhere in the URL, and the last match wins

- **Example:** a subpage whose name contains `bio`, etc.
- **Question:** match whole path segments instead?
- **Decision:**

### 4.4 ❓ Localized or regional paths

- **Example:** `https://www.imdb.com/de/title/tt0111161/`, if such paths exist.
- **Question:** does IMDb use language prefixes? Does Pro accept them?
- **Decision:**

## 5. Other

### 5.1 ❓ Home fallback is `https://pro.imdb.com/name/nm2825198/`

- **Question:** keep it hard-coded, or point it somewhere else?
- **Decision:**

### 5.2 ✅ Logged-out Pro title pages

- **Checked:** Pro does not redirect logged-out title pages anywhere. The `/public/` redirect is for name pages only.
