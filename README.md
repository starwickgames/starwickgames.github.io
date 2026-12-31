# Rivetumble website (repo starwickgames.github.io)

The Rivetumble studio website (renamed from Starwick Games 2026-12-12), served free by GitHub Pages at https://rivetumble.com/ (the old https://starwickgames.github.io/ links redirect to it).

- `index.html`: the home page, a scroll story (an idea, its characters, testing, players, feedback, the next round), then "Our games". Google Play's "Website" field points here. Its files are in `site/`: `night.css` (shared by every page except the policy pages), `night.js` (the story only), the painted scenes, the rolling rivet and `share.jpg` (link previews).
- `coalstride/index.html`: the game's page, a dark showroom with its own colours in `show.css`.
- `characters/index.html`: the boss hall. `hall.js` holds the list of figures; each figure is one packed 3D file; `stage.js` draws them without a library.
- `studio/index.html`: about the studio, and every contact link. `404.html`: shown for a missing page.
- **Every page except the policy pages shares** the top bar, font, buttons and footer (`site/night.css`, `site/pages.css`). Only games that are public may appear here.
- `shots/`, `art/`: 540×960 WebP copies of the store screenshots, the feature graphic, the home picture (`hero.webp`) and the town cut out of it (`town.webp`).
- `favicon-48.png`, `favicon-192.png`: the browser tab icon, the rivet with a see-through background. `favicon.jpg`: the whole logo, used in the top bar and for iPhone home screens.
- Font: Nunito, SIL Open Font License 1.1 (`site/OFL.txt`). The pictures and figures are Rivetumble's own.
- `coalstride/privacy.html`: the privacy policy of Coalstride: Frost Engine (redesigned and moved here 2026-12-16). Google Play's "Privacy policy" field and the game's Settings point here.
- **One policy page per game:** `<game>/privacy.html`, styled by the shared `policy.css`. Copy Coalstride's page and change every fact to what that game really does.
- `wobblewake/privacy.html`: the privacy policy of Wobblewake (published 2026-12-31). The game has no other page here until it is public.
- `walker/privacy.html`: only forwards old links to the page above.
- `walker/remote-data.json`: Walker's live balance numbers, downloaded by the game at start (`REMOTE_DATA_URL` in the walker repo's `src/ui/remote.ts`). Edit, commit and push to change them; GitHub Pages may take up to about 10 minutes to serve the new file. A broken file is ignored by the game, which keeps its built-in numbers.
- `app-ads.txt`: one line for the studio AdMob account, `google.com, pub-2757449067759219, DIRECT, f08c47fec0942fa0`. It must be served at https://rivetumble.com/app-ads.txt, and the same domain must be the Website in every game's Play listing.
- `.nojekyll`: serves the files as they are.
- `CNAME`: tells GitHub Pages the custom domain `rivetumble.com`. The domain and its DNS are in Cloudflare (account supportstarwick@gmail.com).
