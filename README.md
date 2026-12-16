# Rivetumble website (repo starwickgames.github.io)

The Rivetumble studio website (renamed from Starwick Games 2026-12-12), served free by GitHub Pages at https://rivetumble.com/ (the old https://starwickgames.github.io/ links redirect to it).

- `index.html`: the studio page about Walker, designed by ChatGPT from the game's screens (2026-12-06), with fixes after a review at 360 px. Google Play's "Website" field points here.
- `shots/`, `art/`: 540×960 WebP copies of the store screenshots and the feature graphic, and the home picture.
- `coalstride/privacy.html`: the privacy policy of Coalstride: Frost Engine (redesigned and moved here 2026-12-16). Google Play's "Privacy policy" field and the game's Settings point here. `coalstride/index.html` sends people to the home page.
- **One policy page per game:** `<game>/privacy.html`, styled by the shared `policy.css`. Copy Coalstride's page and change every fact to what that game really does.
- `walker/privacy.html`: only forwards old links to the page above.
- `walker/remote-data.json`: Walker's live balance numbers, downloaded by the game at start (`REMOTE_DATA_URL` in the walker repo's `src/ui/remote.ts`). Edit, commit and push to change them; GitHub Pages may take up to about 10 minutes to serve the new file. A broken file is ignored by the game, which keeps its built-in numbers.
- `app-ads.txt`: one line for the studio AdMob account, `google.com, pub-2757449067759219, DIRECT, f08c47fec0942fa0`. It must be served at https://rivetumble.com/app-ads.txt, and the same domain must be the Website in every game's Play listing.
- `.nojekyll`: serves the files as they are.
- `CNAME`: tells GitHub Pages the custom domain `rivetumble.com`. The domain and its DNS are in Cloudflare (account supportstarwick@gmail.com).
