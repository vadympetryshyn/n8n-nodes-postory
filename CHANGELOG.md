# Changelog

## 2027-01-02 — Postory Trigger: when Reply Received arrives

- The **Reply Received** option and the README say that Postory does not check for new comments on its own: the event is
  sent only when the account is refreshed, and the README shows how to read accounts on a schedule.

## 2027-01-02 — README: how many Postory Triggers can run

- The number of webhooks, one per active **Postory Trigger**, depends on the Postory plan (1 to 10); the README said 10.

## 2027-01-02 — AI → Edit Video: captions, shape and speed

- **AI → Edit Video** writes **Captions** of what is said in a video over it, in three looks, with your own script or a
  translation as the text. It also changes a finished video's **Shape** (9:16, 1:1, 16:9) and **Speed** (0.5 to 2). Free;
  one whole video is enough.

## 2027-01-01 — Media → Edit Audio: the music without the voice

- **Media → Edit Audio** has a **Keep** option: **Music** takes the voice out of a sound (a video's too), **Voice** leaves
  the voice alone. It costs credits by the sound's seconds, once an edit, and nothing when none is found.

## 2027-01-01 — Sets on Post → Update, and a set's text is added, never lost

- **Post → Update** takes a **Set** too: a saved set is added to a draft you already have, after the fields you change.
- On **Create** and **Update** a set's text goes only to the set's own accounts and is added at the end of the post's
  text, never in its place and never twice. Until now a text you sent replaced the set's.
- A set may hold files or comments and no text of its own: then only those are added and the post's text stays as it is.

## 2027-01-01 — On n8n Cloud

- Postory is a verified node on n8n Cloud: search **Postory** in the node panel and press **Install node**. The README
  says how each n8n installs it.

## 2026-12-30 — README: where the node installs today

- The node installs on self-hosted n8n. n8n has approved it and has not published it to n8n Cloud yet; until then use
  n8n's MCP Client node there.

## 2026-12-30 — Analytics → Get Posts

- **Analytics → Get Posts** returns the posts of a period (Days, or Since and Until) with their counts, from one
  account or every account, sorted by **Better Than Usual** (views, or engagement where a network has no views, over
  the account's usual post), views, likes, replies, shares, engagement or newest first.

## 2026-12-29 — Templates: an idea is never picked twice, and setup names the node

- **Pick ideas from Google Sheets** marks the idea **waiting for approval** before it asks in Telegram, so the next
  morning's run cannot pick the same idea while you have not answered. Clear its status to offer it again.
- Every template's setup note now names the community node `n8n-nodes-postory` and links how to install it.

## 2026-12-29 — Kind of Work on Generate Video, Change Video and Generate Image

- Options → **Kind of Work** (an ad, a copy of a clip, a realistic photo…): kept on what is made, and with no Model set
  Postory makes it with the model it recommends for that kind of work, when that model can; the price shows it first.

## 2026-12-29 — Change Video: Gemini Omni Edit and its resolution

- **Change Video** → Options → Model: **Gemini Omni Edit** rebuilds the place, the look or the captions from your words,
  the motion and sound kept (no real person's face). **Resolution** picks what it makes: 360p (cheapest), 720p or
  1080p; FLUX and Kling make their own.

## 2026-12-29 — Two templates name every key permission they need

- **Pick ideas from Google Sheets** and **AI agent plans a week of posts** read your post stats, so their setup notes
  now ask for **Read your channel data** beside **Publish & schedule**. Without it the Sheets workflow picked ideas
  without looking at past results. Tick it under Settings → API keys.

## 2026-12-26 — Generate Post shows each model's price

- Post → **Generate Post**: the Model list says what each model costs, a request and each post it writes. The model you
  pick now runs the whole request, so the price goes by it.

## 2026-12-25 — Comment on a published post

- Post → **Comment**: your own comment under a post that already went out, at once or up to two hours later, on every
  account whose network takes comments. The answer says when each goes out (`added`) and which take none (`skipped`).

## 2026-12-25 — TikTok posts go out with no confirmation step

- Publishing or scheduling to TikTok no longer stops for a confirmation link: the post takes its TikTok settings from
  **Network Settings**, or from your last choice for that account. The first time, choose who can view it
  (`privacy_level`); without it the step says so and leaves no draft.

## 2026-12-24 — A TikTok post waits for you as a draft

- Post → **Create** with media for a TikTok account keeps the draft when TikTok asks the account's owner to confirm the
  post, so the link in the error opens it; before, the step deleted that draft. Any other refusal still leaves none.
- A post refused by every one of several accounts says why for each, with TikTok's link.
- When some accounts are scheduled and others are not, each refused one carries its `code` and, for TikTok, the
  `preview_url` to confirm it.
- **Publish Now** to several accounts keeps the draft when any of them gave no clear answer (a timeout, a server error), as
  its post may have gone out; the error says what happened to each account. Where others were sent, such an account
  reads `unknown`, not `failed`.
- Post → **Update** no longer shows Media URLs and Media Binary Properties, which it never used: attach media with
  Media → **Attach From URL** or **Upload**.

## 2026-12-22 — Put an image on a background

- Media → **Put on Background**: a screenshot or picture on your own or a ready-made background, with margins, round
  corners and a shadow. A new image in the media library, or in the image's place on its draft; free.

## 2026-12-22 — Performance for today, yesterday or any dates

- Analytics → **Get Performance**: Days 1 is today so far; **Since** and **Until** take dates in place of Days, so a
  daily report can cover the whole of yesterday.

## 2026-12-19 — A reply that was not sent says so

- Reply → **Answer** fails with the reason (too many replies, the account needs reconnecting, …) when Postory sends
  nothing, so **On Error** can handle it; before, the step looked successful.
- New template: a social replies inbox (AI sorts and drafts, you approve in Telegram, everything is logged).

## 2026-12-17 — Out of credits, in plain words

- A step refused for credits now says what it needs, what you have and where your plan and credits are.

## 2026-12-16 — Edit audio

- Media → **Edit Audio**: trim a song or a voice-over, cut a part out, join files or repeat one to a length, with fades.
  A new MP3 in the media library; free.
- AI → Edit Video: the audio laid over a video can repeat to its end (**Audio Loop**), fade out and stop at a second
  (**Audio To**).

## 2026-12-16 — Read a video

- Media → **Read Video**: what a library video says and shows (the transcript, the text on screen, a summary), to write
  its caption or a post from it. 3 to 18 credits by its length, once per file; a failed read is free.

## 2026-12-16 — No plan: the link to start one

- A step refused because the account has no plan now says so in plain words, with the link to start a plan or the free
  trial.

## 2026-12-16 — Sets

- Post → Create takes a **Set**: a saved set of accounts with their settings, text, first comment and labels (saved in
  the app, the Postory Agent, MCP or the API). What you fill in wins; Text may be left empty to use the set's. With
  Simplify on, `dropped_accounts` names the set's accounts no longer connected and `skipped` what was left off.

## 2026-12-15 — Errors reach the error output

- With On Error set to *Continue (using error output)*, a refused call now goes to the node's error output instead of
  the success one. The reason Postory gives is in `details` (was `description`).

## 2026-12-14 — Longer videos in 1080p

- AI → Upscale Video takes a video longer than one upscaler makes at once (up to 180 s with ByteDance Standard, 120 s
  with Flux): it is split, made in parts and joined back into one video. The quote's `parts` and `split_note` say so.
- AI → Edit Video: a cut falls within half a second of the second asked.

## 2026-12-13 — Monthly plans

- Posts are included in a Postory plan, so Post → Create → Publish Now no longer names a price per account.
- A refusal past the free trial's limits says so, with the link to start the plan.

## 2026-12-12 — Lists instead of typed IDs

- AI → Generate Post and Generate Image → Model, every Folder option and Post → Post Type are now lists read from your
  Postory account. A value typed before, or an expression, keeps working.

## 2026-12-12 — A character's props

- Element → Create / Update → Options: Props (a character's clothes and things, prop elements); Characters works on a
  prop too. Get and Get Many answer `props`.

## 2026-12-12 — Times in your timezone, clearer errors, every comment

- **Scheduled At** picked in n8n's date field, or a time with no offset from a sheet, is now read in the workflow's
  timezone (Workflow settings → Timezone). It was read in the server's, usually UTC, so a post could go out hours off.
  A time with an offset is unchanged.
- Reply → Get Many: the comments people left under your posts, with filters for the account, days, text and unanswered.
- Post → Create → Per-Account Texts: pick the account from the list instead of pasting its ID.
- Post → Create with media that Postory refuses no longer leaves a draft behind on each run, and its answer has the same
  fields as a post without media (the network on each delivery, the time, one word for a waiting delivery).
- Errors say what to do in n8n: which accounts you can pick when none is chosen, and that a refused post is kept as a
  draft. Reply → Answer names the right ID field.
- Postory Trigger: post events carry `post_text`, `post_url` and, when a post fails, `failure_message`; the Slack and
  Google Sheets template uses them.

## 2026-12-12 — Save to Library From URL

- Media → Save to Library From URL: an image, video or audio file from a public URL goes straight into the media
  library, on no post. Its `asset.asset_id` is what AI → Generate Image and Generate Video take (Start Image ID,
  Image IDs to Change, reference files).

## 2026-12-11 — Start Image ID

- AI → Generate Video → Options: the first-frame option is now labelled **Start Image ID** — it takes a media library
  asset ID (or a post's media ID), never a URL. Saved workflows keep their value.
- README: a retried item is a new request; Postory's pace guard stops a retried publish going out twice, and a
  retried AI step starts a new, paid generation (leave Retry On Fail off on AI steps).

## 2026-12-11 — Images from your own images

- AI → Generate Image → Options: Image IDs to Change (the images it changes) and Example Image IDs (images whose look
  it copies), sent as `images` and `example_images`.

## 2026-12-11 — A character's own voice and places

- Element → Create / Update → Options: Voice (a character's own voice element; a video naming the character speaks
  in it), Locations (a character's places) and Characters (on a voice or a location: whose it is). Get and Get Many
  answer `voice`, `locations` and `characters`.

## 2026-12-10 — The video model cut

- AI → Upscale Video: Upscaler is ByteDance Standard or Flux Upscale; ByteDance Pro is gone (a workflow still set to it
  fails with `model_retired`, naming Flux as its replacement, and nothing is charged).
- AI → Generate Video → Options: Reference Image, Video and Audio IDs work on any model that takes them, as many as it
  takes (GET /v1/videos/models lists each model's limits); reference audio needs no image or video beside it. A model
  taken off the list fails with `model_retired` and its replacement.

## 2026-12-10 — Older workflows keep their account

- A workflow saved before 1.0.20 still finds its Account (and, in AI → Edit Video, Audio and Folder) set the old
  way, so it runs again without being set again in Options.
- A Create with Publish Now that cannot go out says why each account is refused, not only "see preflight".

## 2026-12-09 — Continue a video

- AI → Generate Video → Options → Continue Video ID: the new clip continues that library video from its end, so
  one long video is made in parts and joined with Edit Video. On Seedance it extends the video itself;
  on Veo and Grok it starts on its last frame.

## 2026-12-09 — Elements

- New resource Element: Get Many, Get, Create, Update and Delete the characters, products, places, brands, voices and
  texts you keep in Postory, each called by its @slug in an AI prompt. Create and Update take a Category, Slug, Text and
  comma-separated media library Asset IDs (a voice: one MP3 or WAV of 2-15 s).

## 2026-12-09 — Videos with references and sound

- AI → Generate Video → Options: Reference Image IDs (a character, product or logo in the clip), Reference Video IDs
  (motion or camera to follow) and Reference Audio IDs (a voice the person speaks in, or music), each comma-separated
  media library IDs, on Seedance models; and Sound (off: a silent clip). A model that can't take one fails the node
  with the reason, and nothing is charged.

## 2026-12-08 — Changes asked by n8n's review

- Reply → Get Many to Answer has Return All (every page, by cursor) and Limit, like the other lists.
- Optional fields moved into Options: Account (Post → Get Many, Analytics, Reply → Get Many to Answer, Account →
  Get Connect Link) and, in AI → Edit Video, Audio ID, Audio Mode, Audio At, Audio From and Folder. Workflows built on an earlier
  version keep working (see 2026-12-10).
- The Postory Trigger's form no longer carries the public-https and webhook-limit notice; the README has it.

## 2026-12-07 — Write posts from documents

- AI → Generate Post → Options → Document URLs: https links to PDF (30 pages at most), DOCX, TXT or Markdown files
  (10 MB, 5 at most) the posts are written from. Postory reads their text; a scanned PDF is refused.

## 2026-12-07 — Publishing a post with several accounts

- Post → Publish Now (and Create with Publish Now and media) publishes to every account on the post. Before, a post
  with several accounts ended green and nothing was published.
- A post that cannot go out as it is fails the node with the reason, instead of ending green; so does a schedule that
  no account took. A schedule some accounts refused says `partially_scheduled` and why.
- Create with media answers like Create without it: `mode`, `status` and `web_url`.
- A publish to one account answers with the post's `permalink`, or `last_error` when it failed.
- Publish Now needs no approval: your API key's publish permission is enough. The Approval Token field is gone.

## 2026-12-07 — Change Video

- AI → Change Video: change something inside a media library video — swap, add, remove or restyle what the words say,
  a person or thing from photos put in — its motion and sound kept, with FLUX Video Edit (words only) or Kling 4 Flash
  Edit (photos), priced before it starts and capped by Max Credits (`POST /api/v1/videos/change/quote`, then
  `POST /api/v1/videos/change`).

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
