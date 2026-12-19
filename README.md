# VibeOrbit

[Live multiplayer](https://vibeorbit-shahkar.shahkarhassan8.chatgpt.site/) · [Try the practice chat](https://shahkarhassan.github.io/vibeorbit/) · [Launch a server-backed pilot on Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/shahkarhassan/vibeorbit)

Send emoji and gift notes up to 80 characters. Optional adult age bands and gender default to hidden. A small on-device naive Bayes model trained on hand-labelled emoji estimates conversation themes and suggests replies. Neither the model nor the exported video receives the note or profile fields. Gift cards are free and have a 10-second cooldown.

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

## Live rooms and owner controls

The independent Worker uses one SQLite-backed Durable Object per room for WebSocket fan-out. D1 stores temporary room state and moderation records. HTTP polling is a fallback for blocked connections. The managed ChatGPT Site uses a distinct database with periodic server-side reconciliation. GitHub Pages runs practice only.

Create a private owner key locally with 16 random bytes in lowercase hex, then store only its SHA-256 hex digest as the OWNER_DIGEST Worker secret. Never commit the key. Open /#admin on the Worker to unlock reports, review a flag, suspend new matches for one browser for 24 hours or set a Patreon profile. The dashboard is disabled on this Worker until configured.

## Public beta

English, Chinese, Japanese, Korean and Urdu are supported in chat. Daily tasks reset at UTC midnight. Local stamps use self-selected regions. Video replays require mutual approval. Capture format depends on the browser.

For adults only. No end-to-end encryption. Browser blocks and rate limits can be bypassed by clearing site data. Reports contain no chat content. Assign an operator for regular review before promoting widely. Monitor storage and request usage. The support URL is optional and no payment details enter this app.

Land mask derived from [Natural Earth](https://www.naturalearthdata.com/) country polygons. See [third-party notices](THIRD_PARTY.md).

### Reliable chat delivery
The browser uses authoritative HTTP polling, idempotent message IDs, acknowledged sends, and session recovery within a five-minute inactivity window. WebSocket upgrades are no longer required for chat. “Sent to server” confirms persistence, not that the other person has read a message.
