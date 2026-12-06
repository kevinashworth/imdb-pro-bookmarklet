# imdb-pro-bookmarklet

This is a bookmarklet to whisk you to the Pro version of the IMDb page of your favorite movie / actor / director / writer / grip.

## Install

To install and to learn more about this bookmarklet, [see my blog post](https://www.kevinashworth.com/2020-07-28-imdbpro-bookmarklet/).

The bookmarklet itself is in [`src/bookmarklet`](src/bookmarklet); its readable source is [`src/imdb-pro.js`](src/imdb-pro.js).

## Development

Requires Node.js 22 or later.

```sh
npm install
npm run lint        # oxlint
npm run fmt         # format with oxfmt
npm run fmt:check   # check formatting
npm test            # currently runs lint and format check
```

## Making Bookmarklets

Want to make bookmarklets from your JavaScript? Check out [make-bookmarklet](https://github.com/kevinashworth/make-bookmarklet).
