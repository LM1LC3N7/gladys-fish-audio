# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [0.1.2] - 2026-12-08

### Changed

- Cover: the official logo of Fish Audio (with its trademark notice)

## [0.1.1] - 2026-12-02

### Added

- First version: Fish Audio as the text-to-speech provider of Gladys (type
  `tts`, Gladys 5.3.0+), with the API key of the user's own account
  (official REST API `POST /v1/tts`, MP3 128 kbit/s).
- One Fish Audio voice per language (French, English, German), given by its
  identifier or the address of its page; model `s3-pro`, `s2.1-pro` or
  `s2-pro`; speaking speed.
- Cost guards: each text cut to a byte bound (1,000 by default), daily limit
  in UTF-8 bytes kept in `/data` (20,000 by default, UTC day), clips replayed
  from memory for the same text, voice, model and speed, identical requests at
  the same moment sharing one request, no retry, at most 2 requests at once.
- A key refused (HTTP 401) never sent again until it changes or the Test
  button succeeds; a pause after a throttling, a server error or no credit
  left (HTTP 402; 60 s doubled up to 1 h, `Retry-After` up to 6 h), kept
  across a restart.
- "Test the voice" button.

[Unreleased]: https://github.com/LM1LC3N7/gladys-fish-audio/compare/v0.1.2...HEAD
[0.1.2]: https://github.com/LM1LC3N7/gladys-fish-audio/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/LM1LC3N7/gladys-fish-audio/releases/tag/v0.1.1
