# Space Engineers 2 Wiki (self-hosted)

A placeholder for an ad-free Space Engineers 2 reference generated from the game's own
data, in the style of our [Mindustry wiki](https://github.com/BlaiseBaptist/mindustry-wiki).

**Status: template.** The site has the shared layout, search, the Wikis page,
a 404 and hosting, but no game pages yet. Space Engineers 2 has no dedicated server on Steam yet, so its data needs a copy of the game. (Steam app 1133870.)
We'll pull it on war, our Linux box, the way the
[Space Engineers wiki](https://github.com/BlaiseBaptist/space-engineers-wiki) pulls its
dedicated server data, once there's a source.

- `gen/gen.mjs` writes the home page, `/wikis/` (from the shared `gen/wikis.mjs`),
  the 404 and `search.json` into `build/site`.
- `build.sh` generates into `build/next` and swaps it in. Only one build runs at a time.

## Develop

```sh
./build.sh           # build the server and generate build/site
npm test             # generated site and dev server
packages/wiki-serve/target/release/wiki-serve 8000   # serve build/site on http://127.0.0.1:8000 (dev theme)
```

## Hosting

- The server, `packages/wiki-serve` (Rust, built by `build.sh`), serves `build/site` on 127.0.0.1:8752 (static files GET/HEAD only,
  no directory listings, no dotfiles, security headers). Any other port, a
  non-loopback host or `--dev` adds the dev theme in `hosting/dev-theme.css`;
  `--prod` turns it off. The default port is in `hosting/serve.conf`.
- Live site: <https://space-engineers-2.tail2b35ba.ts.net>. The wiki is its own userspace
  Tailscale node (`hosting/com.blaise.tailscaled-space-engineers-2.plist`, state in
  `~/.local/state/ts-space-engineers-2`) whose Funnel points straight at the server on 8752
  (`hosting/com.blaise.space-engineers-2-wiki.serve.plist`). Log the node in with
  `~/factorio-wiki/hosting/join-tailnet.sh space-engineers-2 8752`.
- `hosting/com.blaise.space-engineers-2-wiki.build.plist` rebuilds the site nightly at 06:37.
- Deploy: `./deploy.sh` fast-forwards to `origin/main`, runs `build.sh`, installs or restarts
  the `com.blaise.space-engineers-2-wiki.serve` launchd job and checks that it answers.

Space Engineers 2 is © Keen Software House; this site is not affiliated with them.

## Shared files

These files are byte-identical in every wiki repo: `gen/base.css`, the design system (header, nav, the Wikis link, search, tables, chips, cards, buttons, forms, footer, 404); `gen/wikis.mjs`, the list of wikis behind `/wikis/`; the tests guarding them (`tests/base-css.test.mjs`, `tests/wikis.test.mjs`); and the static server `packages/wiki-serve` with `tests/wiki-serve.test.mjs` and `tests/helpers/wiki-serve.mjs`. `hosting/serve.conf` (port) and `hosting/dev-theme.css` are this site's own. base.css uses only CSS variables for color; `gen/style.css` defines this site's palette in `:root`. The canonical copies live in mindustry-wiki: edit them there and run its `scripts/sync-shared.sh`, which copies them into every sister checkout.
