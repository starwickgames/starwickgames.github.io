# starwickgames.github.io

The Starwick Games website, served free by GitHub Pages at https://starwickgames.github.io/.

- `index.html`: the studio page about Walker, designed by ChatGPT from the game's screens (2026-12-06), with fixes after a review at 360 px. Google Play's "Website" field points here. Privacy and contact links are added with the game Gmail.
- `shots/`, `art/`: 540×960 WebP copies of the store screenshots and the feature graphic, and the home picture.
- `walker/privacy.html`: Walker's privacy policy, kept local (in `.git/info/exclude`) until the game Gmail replaces `{{CONTACT_EMAIL}}`; then remove it from the exclude file and commit it. Google Play's "Privacy policy" field points here. Source draft: `design/privacy-policy-draft.md` in the walker repo.
- `walker/remote-data.json`: Walker's live balance numbers, downloaded by the game at start (`REMOTE_DATA_URL` in the walker repo's `src/ui/remote.ts`). Edit, commit and push to change them; GitHub Pages may take up to about 10 minutes to serve the new file. A broken file is ignored by the game, which keeps its built-in numbers.
- `app-ads.txt`: added once the AdMob account exists. Its one line is `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`, with the publisher ID from AdMob → Settings.
- `.nojekyll`: serves the files as they are.
