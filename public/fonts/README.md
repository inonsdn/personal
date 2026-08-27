# public/fonts

Empty by default: the type is loaded from Google Fonts in `index.html`
(Charm for display, Sarabun for text).

To self-host instead — no third-party requests — put the font files here
(`.woff2`), remove the `fonts.googleapis.com` link from `index.html`, and add
`@font-face` rules to `src/styles/globals.css`:

```css
@font-face {
  font-family: 'Charm';
  src: url('/fonts/charm-regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
```

`--font-display` and `--font-body` in `src/styles/globals.css` decide what is
used where; both already carry system fallbacks.
