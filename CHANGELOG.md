# Changelog

## 2026-12-07 — Publishing a post with several accounts

- Post → Publish Now (and Create with Publish Now and media) publishes to every account on the post. Before, a post
  with several accounts ended green and nothing was published.
- A post that cannot go out as it is fails the node with the reason, instead of ending green; so does a schedule that
  no account took. A schedule some accounts refused says `partially_scheduled` and why.
- Create with media answers like Create without it: `mode`, `status` and `web_url`.
- A publish to one account answers with the post's `permalink`, or `last_error` when it failed.
- Publish approval: the answer carries an `approval_token`, and Publish Now takes it once the link is approved.

## 2026-12-06 — Save Video Frame

- Media → Save Video Frame: the still of a video at a moment into the media library as an image — a start frame for
  the next AI video (`POST /api/v1/videos/frame`, free).

## 2026-12-06 — Upscale Video

- AI → Upscale Video: recreate a media library video below 1080p in 1080p with Flux Upscale, ByteDance Standard or
  ByteDance Pro, priced before it starts and capped by Max Credits (`POST /api/v1/videos/upscale/quote`, then
  `POST /api/v1/videos/upscale`).

## 2026-12-06 — Accounts from an expression or an AI Agent

- Accounts on Post → Create and AI → Generate Post also take a comma-separated string or a JSON array (what an
  expression or an AI Agent's `$fromAI` gives), not only the picker's list.
- A validation error names the field it is about (`connection_ids: Input should be a valid list`).

## 2026-12-06 — Draw Image

- AI → Generate Post gets a Draw Image option: one AI image per post, priced with the post and counted in Max
  Credits (`image` of `POST /api/v1/generations`).

## 2026-12-06 — Chat presets removed

- AI → Generate Post loses its Preset option: Postory no longer has chat presets (`POST /api/v1/generations`
  takes no `preset`).

## 2026-12-06 — Edit Video

- AI → Edit Video: join, trim, cut or replace part of media library videos into one new video, free and never
  re-encoded (`POST /api/v1/videos/edit`).

## 2026-12-06 — trusted publishing

- Releases are published from GitHub Actions through npm trusted publishing (OIDC), with provenance; no npm token.

## 2026-12-06 — first release

- First release: the Postory node (accounts, posts, media, deliveries, AI generation, analytics, replies) and the
  Postory Trigger (post published, failed or scheduled; reply received; import completed).
