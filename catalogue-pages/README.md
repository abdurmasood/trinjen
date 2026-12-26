# Catalogue pages

`pages.html` is the source of the homepage magazine: one 1200 × 1652 section per page, in reading order.
`photos/` holds photos used only here. The visitors' copies are the exports in `public/images/catalogue/`.

After the front cover, pages pair up, so each piece's photo comes first and its details second.

## Exporting again

1. From the repo root, run `python3 -m http.server 4899 --bind 127.0.0.1` and open
   `http://127.0.0.1:4899/catalogue-pages/pages.html` in Chrome at 100% zoom.
2. For each changed page, find its `<section>` in the Elements panel, right-click it and choose
   "Capture node screenshot".
3. Save it under the section's id, keeping the size at 1200 × 1652:
   `cwebp -q 84 -resize 1200 1652 cover.png -o public/images/catalogue/cover.webp`
4. If the words or photos changed, update `app/(site)/_sections/catalogue-pages.ts` too.
   `bun test` fails if the two disagree on the words.
