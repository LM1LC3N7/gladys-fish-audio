# TODO

## Before announcing

- [ ] Test on a real Gladys 5.3+ with a real Fish Audio account and a little
      API credit: the Test button, a "Play a notification" scene action on a
      Sonos or Cast speaker, a wrong key, an unknown voice identifier, an
      account without credit.
- [ ] Turn on "Private vulnerability reporting" (SECURITY.md points there).
- [ ] Add the `gladys-assistant-integration` topic to publish in the store
      (after the first release: the store validator needs the GHCR image).
- [ ] Store fields left out of the manifest on purpose (Louis' rule):
      keywords `Fish Audio`, `TTS`, `text-to-speech`, `voice cloning`,
      `synthèse vocale`; no `countries` (worldwide).

## To confirm on a real account (built without one)

- [ ] The `Content-Type` of the clip (the documentation names none; MP3 types,
      `application/octet-stream` or none are accepted, then the first bytes
      must be an ID3 tag or an MPEG frame sync).
- [ ] The status for an unknown `reference_id` (400, 404 or 422 expected:
      "invalid", refunded).
- [ ] What Fish Audio bills: assumed the UTF-8 bytes of `text` as sent (before
      its own normalization of numbers and dates).
- [ ] The answer to an exhausted credit (402 documented) and to a 6th request
      at once (429 without `Retry-After` documented).
- [ ] Whether the API keys are always 32 hexadecimal characters (accepted:
      16 to 256 of `A-Z a-z 0-9 - _`).
- [ ] The name of the free fair-use model (`s2.1-pro-free` on the endpoint
      page, `s3-pro-free` on the price page): not offered until settled,
      since an unknown name is billed as s2.1-pro.

## Later

- More languages than the three of the Gladys interface, if Gladys starts
  sending them.
- Cache of the clips in `/data` (today in memory only, lost at a restart).
- `latency: "normal"` (better quality, slower) as an option.

## Decisions

- **0.1.0 set by hand** in package.json, package-lock.json and the manifest
  (`docker_image` `ghcr.io/lm1lc3n7/gladys-fish-audio:0.1.0`); the Release
  workflow takes over afterwards.
- **`gladys_version: ">=5.3.0"`**: the `tts` type arrived with Gladys 5.3.0.
- **Built on gladys-azure-speech** (same guards, same structure): `/data`,
  queue, pause, refusal, cache, status.
- **REST API through Node's `fetch`**, JSON body (not MessagePack: no inline
  reference audio is sent), not the Fish Audio SDKs: no dependency beyond the
  Gladys SDK. Only documented fields are sent: `text`, `reference_id`,
  `format: "mp3"`, `mp3_bitrate: 128`, `normalize: true`,
  `latency: "balanced"`, `prosody.speed` (only when not 1), `language`.
- **`redirect: 'manual'`**: fetch would carry the Authorization header to a
  redirect target; a 3xx is a bad answer.
- **No retry anywhere**: a retried synthesis may be billed twice and the
  answer must fit the 30 s of Gladys (25 s budget).
- **Models**: `s3-pro` (default, "recommended"), `s2.1-pro`, `s2-pro`, all
  15 USD per million bytes; not s1 (retiring 2026-12-31), not drama-3
  (50 USD), not the free model (name unclear, see above). The model goes in
  the `model` header, only from this list.
- **Voices**: one optional identifier per language (32 hex characters, or
  the address of the voice page on fish.audio, nothing else); an empty one
  takes the voice of the default language, else no `reference_id` (the
  Fish Audio default voice). Not checked at start-up (no call at start-up):
  a wrong one is answered with an error status, refunded.
- **Daily limit, not monthly** (brief of lot 26: billed per use, daily cap):
  20,000 UTF-8 bytes by default (about 0.30 USD a day), UTC day, counted
  before the request leaves, refunded only when Fish Audio answered an error
  status or the connection never opened; a day ahead in `/data` kept (clock
  behind), further ahead carried over onto today; the day only moves forward.
- **Texts bounded**: cut to `max_text_bytes` (1,000 by default, 100 to 4,000),
  at a space in the second half when there is one, never inside a character.
  Cut rather than refused: an alarm announcement half said beats none.
- **Only a 401 is a refusal**. A 402 (no credit) pauses like a 429 or a 5xx
  (60 s doubled up to 1 h) and says "add credit"; a 403 is "denied", never a
  refusal, no pause.
- **Refused key**: two 8-bit HMAC-SHA-256 prints (labels `a` and `b`) under a
  random salt in `/data`; the full hash in memory only, so a new key is always
  tried in the same process; after a restart another key collides only if
  both prints coincide (1/65,536), and the Test button clears it (rule of
  lot 26, after wsdot and sharp-aquos).
- **The body of an error answer is never read nor shown**: it could quote the
  text; the status code says enough.
- **No call at start-up or on a schedule**: the key is checked by the first
  announcement or the Test button. The status says "Ready", not "Connected".
- **Cache**: 50 clips, 20 MB of base64, 7 days, in memory only; identical
  requests at the same moment share the request in flight.
- **/data never blocks a synthesis, but never opens the cap either** (review
  r1; paid per byte, unlike azure-speech): the count is checked in memory, the
  write awaited 1 s at most. While /data was never read (unreadable,
  read-only, missing by mistake) or cannot be written, only a reserve budget
  holds for the day: the smaller of the daily limit and 2,000 bytes
  (`FALLBACK_DAILY_BYTES`), every send counted in memory, the status says so
  (`not_persisted`, then `limit_fallback`), lifted when /data is read or
  written again. A /data truly empty (ENOENT, first start) keeps the normal
  limit. A refund only goes to the UTC day the bytes were counted on; the
  language is part of the cache key; a redirect (opaque, status 0, or 3xx)
  is `bad_answer`.
- **No categories beyond `assistants`** (the spec of the `tts` type).
- **Concurrency 2** (the pay-as-you-go plan allows 5, shared with speech to
  text): leaves room for the user's other uses of the key.
- 2026-12-08 — Logo: permitted; https://fish.audio header logo (the waveform fish icon, inline SVG of the nav bar, nav-logo asset, copied as is to assets/logo.svg); https://fish.audio/terms/ has only a general Content clause, no logo clause; holder read in the footer: Hanabi AI Inc.

## Next patch

- `stop()` waits for `this.store.flush?.()` without a bound (`src/app.js:186`): a hung /data write makes the stop hang. Bound the wait (1 s, as in `gladys-inworld-tts`). Seen during the lot 27 inworld-tts review.
