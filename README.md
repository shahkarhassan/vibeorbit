# VibeOrbit

[Live multiplayer](https://vibeorbit-shahkar.shahkarhassan8.chatgpt.site/) · [Try the practice chat](https://shahkarhassan.github.io/vibeorbit/) · [Launch a server-backed pilot on Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/shahkarhassan/vibeorbit)

Spin the globe, start a conversation with a wave and save a vertical replay. VibeOrbit uses a fixed emoji palette so people can chat without a shared written language.

| Experience | GitHub Pages | Cloudflare Worker |
| --- | --- | --- |
| Globe, offline practice bot and replay | Yes | Yes |
| One-time invites and random matching | No | Yes |
| Regional passport stamps, blocking and reporting | No | Yes |

## Deploy a small pilot

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/shahkarhassan/vibeorbit)

1. Sign in to Cloudflare, select your account and connect the Git provider. Choose a new repository name if Cloudflare asks to copy the project.
2. Use the Free plan. Keep the D1 binding named `DB`. Confirm the build command is `npm run build` and deploy command is `npm run deploy`. The deploy script applies the database migration before publishing the Worker.
3. Open the resulting workers.dev address. Create an invite, then join from a different browser profile or phone. Exchange emoji, request a replay from both sides, then end the chat. Use Test in a second tab for a local two-person check.
4. If deploying manually, create D1 with `npx wrangler d1 create vibeorbit-db`, add the returned database_id under d1_databases in wrangler.jsonc, then run the build and deploy scripts in an authenticated Wrangler session.

## Local development

Use Node 22.13+ or Node 24. Run these commands in order.

~~~sh
npm install
npm test
npm run dev
~~~

Tests use in-memory SQLite and Miniflare with D1. The build generates a static practice demo in docs and the full client in dist. Commit regenerated docs after UI changes. GitHub Pages uses the main branch and /docs.

## Pilot limitations

- Polling runs about every 1.5 seconds per active foreground participant. Monitor Worker requests and D1 usage. Consider WebSockets before growing traffic.
- Keep an adult test group. Regions are voluntary and unverified. The browser stores an identifier and stamps. D1 temporarily holds messages. Ending clears messages, and scheduled cleanup removes inactive rooms. No end-to-end encryption.
- Reports flag browser pairs in the blocks table. There is no staffed review service. Resetting browser data bypasses blocks. Add abuse prevention, a review process, privacy and terms pages, and an operator contact before promoting to strangers.
- Replay export requires mutual in-app consent during a live chat. Participants can still capture their own screens. No payments or ads are enabled.

Land mask derived from [Natural Earth](https://www.naturalearthdata.com/) country polygons. See [third-party notices](THIRD_PARTY.md).
