# Fish Audio for Gladys Assistant

Unofficial [Gladys Assistant](https://gladysassistant.com) integration, not
affiliated with Fish Audio: a **text-to-speech provider** (manifest type
`tts`) that speaks the Gladys announcements with the voices of **Fish Audio**
(its voice library or your cloned voices), billed per byte of text to the API
credit of your own account.

- One Fish Audio voice per language (French, English, German), the model
  (`s3-pro`, `s2.1-pro`, `s2-pro`) and the speaking speed;
- cost guards: each text cut to a byte bound, a daily limit in bytes kept in
  `/data` (20,000 by default), the same sentence replayed from memory, no
  retry that could be billed twice;
- the official REST API (`POST /v1/tts`, Bearer key, JSON in, MP3 out) through
  Node's own `fetch`: no dependency beyond the Gladys SDK.

Needs Gladys 5.3.0 or later. Never tested with a real Fish Audio account yet.

Documentation: [English](docs/en.md) · [Français](docs/fr.md).

## Development

```bash
npm install
npm test            # node --test
npm run lint
npm run format:check
npm run mutants     # mutation check of the guards (scripts/mutants.json), with memcap
npm run cover       # regenerates cover.png
```

Rules for contributors and coding assistants: [CLAUDE.md](CLAUDE.md).
Open points and decisions: [TODO.md](TODO.md).

## Credits and license

Apache-2.0 ([LICENSE](LICENSE)). See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Fish Audio and its logo are trademarks of Hanabi AI Inc. This integration is unofficial and is not affiliated with, endorsed or sponsored by Hanabi AI Inc.
