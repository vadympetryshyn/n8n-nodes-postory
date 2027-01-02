# n8n-nodes-postory

The official [Postory](https://postory.io) nodes for [n8n](https://n8n.io/). Postory is a social media scheduler you run with AI:
create standout content with AI and publish it to every social network you connect.

With these nodes a workflow can write posts with Postory AI, generate images and videos, schedule or publish posts
to your connected accounts, upload media, follow each delivery, read post stats and answer replies — and start a
workflow when a post is published or fails, or when someone replies.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Trigger](#postory-trigger) ·
[Examples](#examples) · [Notes](#notes) · [Resources](#resources)

## Installation

Postory is a verified node. On n8n Cloud or self-hosted, open the node panel, search **Postory** and press
**Install node**; the n8n owner does this once.

A self-hosted n8n can also take the newest version: **Settings → Community nodes → Install**, then
`n8n-nodes-postory` ([community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/)).
n8n reviews each update before the node panel offers it, so the newest operations below reach n8n Cloud a little after npm.

## Credentials

1. Sign in at [postory.io](https://postory.io) and connect your social accounts on **Channels**.
2. Open **Settings → API keys** and create a key (it starts with `pst_`).
3. In n8n create a **Postory API** credential and paste the key. Leave **Base URL** as `https://postory.io`, or put your own server's address if you run Postory yourself.

Publishing through the API uses your Postory plan: posts are included, on X up to 300 a month (then 3 credits each, and 20
more for a link). An older account without a plan pays 3 credits a post. AI work (posts, images, videos) is charged in credits at the same prices as in the app.

Tick the permissions the workflow needs when you create the key: **Publish & schedule** to publish and answer
replies, **Read your channel data** for comments, post stats and the trigger's *Reply Received* and *Import Completed*
events.

## Operations

The networks and accounts you can pick are read from Postory live, so a network Postory adds shows up here without a
node update.

| Resource | Operations |
| --- | --- |
| Account | Get Many (your connected accounts), Get Networks, Get Connect Link |
| Post | Create (draft, schedule, next free slot or publish now), Get, Get Many, Update, Schedule, Publish Now, Comment (under a published post), Archive |
| Media | Upload (a file from a previous node), Attach From URL, Save to Library From URL (its `asset.asset_id` is what Generate Image and Generate Video take), Save Video Frame (a still of a video into the media library), Edit Audio (trim, cut, join or loop audio files), Put on Background (a screenshot or picture on a background with margins, round corners and a shadow) |
| Delivery | Get Many, Get Status, Cancel, Reschedule |
| Element | Get Many, Get, Create, Update, Delete (a character, product, place, brand, voice or text, called by @slug in AI prompts) |
| AI | Generate Post, Generate Image, Generate Video, Get Generation, Format Text |
| Analytics | Get Post Stats, Get Performance |
| Reply | Get Many (comments under your posts), Get Many to Answer, Answer |

- **Create** takes one text for every account, or a separate text per account (**Per-Account Texts**). Split a thread with a
  line of `---` between posts and turn on **Thread**.
- **Publish Now** checks the post first and publishes it to every account on it; if one account cannot take it,
  nothing goes out and the node says why. No approval step: your API key's publish permission is enough.
- **AI** operations wait for the result up to a timeout you set; if it runs longer, the node returns the generation
  ID for **Get Generation**. Images and videos are quoted first, and **Max Credits** stops one that costs more.
- **Times**: one picked in n8n or written with no offset (`2026-12-28 09:30`) is in the workflow's timezone
  (Workflow settings → Timezone).
- A retried item is a new request. Postory refuses a second post to the same account within 10 minutes, or the same
  text within 24 hours, so a retried publish does not go out twice. A retried AI step starts a new, paid generation:
  leave **Retry On Fail** off on AI steps.
- The node can be used as a tool by n8n's **AI Agent**.

## Postory Trigger

Pick the events (Post Published, Post Failed, Post Scheduled, Reply Received, Import Completed) and, if you like,
the accounts. Post events carry the post's text (`data.post_text`), its link in Postory (`data.post_url`) and, for a
failed post, the reason in words (`data.failure_message`). When the workflow is activated the trigger registers a Postory webhook and removes it when the workflow
is deactivated. Each event is checked against its signature before the workflow runs.

**Reply Received needs a read.** Postory does not check for new comments on its own: the event is sent when the account
is refreshed, for comments posted in the 48 hours before. To hear of them, add a second workflow: **Schedule
Trigger** → Postory *Account → Get Many* → *Reply → Get Many* with that account in **Filters → Account**. A read of
data over an hour old refreshes the account for 1 credit; the key needs **Refresh channel data**. YouTube comments
send no event.

Postory delivers webhooks only to a public `https` address: a local n8n needs a tunnel. Each active
Postory Trigger uses one of your webhooks: how many you have depends on your plan (1 to 10).

## Examples

- **RSS to social:** RSS Feed Trigger → Postory *AI → Generate Post* (the article as source text) → Postory *Post →
  Create* with mode *Next Free Slot*.
- **Content calendar in Google Sheets:** Schedule Trigger → Google Sheets (rows due today) → Postory *Post → Create*
  with mode *Schedule* and media URLs → Google Sheets (mark as scheduled).
- **Failure alerts:** Postory Trigger (*Post Failed*) → Slack or Telegram message with the error and the post link.

Ready-made templates in [`templates/`](templates/) (import the JSON into n8n, then pick your Postory credential and accounts), also on
[postory.io/integrations/n8n](https://postory.io/integrations/n8n):

- RSS or blog → social posts written by Postory AI, queued into your next free slots
- Google Sheets content calendar → scheduled posts, row marked as scheduled
- Daily AI post with an image → approve in Telegram → published
- New YouTube video → a social post for each of your accounts
- Published or failed posts → a Google Sheets log and a Slack alert
- New reply → AI answer draft → approve in Telegram → answered
- Replies inbox: AI sorts each new comment and drafts an answer → approve in Telegram → answered and logged in Google
  Sheets, with an alert when a post fails
- AI Agent chat that plans and schedules a week of posts
- Idea list in Google Sheets: AI picks today's idea by what performed best, writes a post with an image → approve in
  Telegram → queued or archived, the sheet marked

## Notes

- Errors carry Postory's code: out of credits or past the free trial's limits (with a link to your plan), posting too often (with the next allowed
  time) and rate limits are explained in the error message.
- TikTok needs to know who can view a post. Set it once in the post's TikTok settings in Postory, or in **Network
  Settings** here (`privacy_level`, e.g. `PUBLIC_TO_EVERYONE`); from then on every post to that account starts at your
  last choice.
- The API reference is at [postory.io/docs/api](https://postory.io/docs/api).

## Resources

- [Postory](https://postory.io)
- [Postory API docs](https://postory.io/docs/api)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## Version history

See [CHANGELOG.md](CHANGELOG.md).
