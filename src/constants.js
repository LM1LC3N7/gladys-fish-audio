// -----------------------------------------------------------------------------
// Fixed values: the Fish Audio models offered, the speeds, and the limits the
// integration holds itself to.
//
// From the Fish Audio documentation (docs.fish.audio, "Text to Speech" and
// "Pricing and rate limits", December 2026): POST https://api.fish.audio/v1/tts,
// billed per million UTF-8 bytes of text (15 USD for s3-pro, s2.1-pro and
// s2-pro), 5 requests at once on the pay-as-you-go plan, 429 without
// Retry-After when exceeded.
// -----------------------------------------------------------------------------

export const ENDPOINT = 'https://api.fish.audio/v1/tts';

/**
 * The models offered (sent in the `model` header). An unknown model name is
 * silently replaced by s2.1-pro on Fish Audio's side (billed): only this list
 * is ever sent. Left out: s1 (retiring on 2026-12-31), drama-3 (50 USD per
 * million bytes), the free fair-use models (their names differ between the
 * endpoint page and the price page).
 */
export const MODELS = ['s3-pro', 's2.1-pro', 's2-pro'];
export const DEFAULT_MODEL = 's3-pro';

/** The Gladys languages, each with its own voice. */
export const LANGUAGES = ['fr', 'en', 'de'];

/** `prosody.speed` (Fish Audio accepts 0.5 to 2.0); '1' sends no prosody. */
export const SPEEDS = ['0.8', '0.9', '1', '1.1', '1.25'];

/** MP3, 128 kbit/s (Fish Audio's default): small clips every speaker plays. */
export const MP3_BITRATE = 128;

export const ACTIONS = { TEST: 'test_voice' };

/** The SDK caps the text at 2,000 characters; the bytes billed are bounded again here. */
export const MAX_TEXT_CHARS = 2000;
export const DEFAULT_MAX_TEXT_BYTES = 1000;
export const MIN_MAX_TEXT_BYTES = 100;
export const MAX_MAX_TEXT_BYTES = 4000;

/** The clip the SDK accepts (decoded), read no further. */
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024;
/** Gladys waits 30 s for the ack: the whole answer fits in 25 s, queue included. */
export const DEADLINE_MS = 25_000;
/** Requests in flight at once (the pay-as-you-go plan allows 5); the others wait in a bounded queue. */
export const MAX_IN_FLIGHT = 2;
export const MAX_WAITING = 8;

/** Pause after a throttling, a server error or no credit: 60 s, doubled up to 1 h; a Retry-After up to 6 h. */
export const PAUSE_MIN_MS = 60_000;
export const PAUSE_MAX_MS = 3_600_000;
export const RETRY_AFTER_MAX_MS = 6 * 3_600_000;

/** Clips kept in memory (same text, same voice, same model, same speed: not billed twice). */
export const CACHE_MAX_ENTRIES = 50;
export const CACHE_MAX_CHARS = 20 * 1024 * 1024;
export const CACHE_TTL_MS = 7 * 24 * 3_600_000;

/** /data read again on this timer while it cannot be read; the first read waits this long. */
export const STORE_RETRY_MS = 10_000;
export const STORE_LOAD_BUDGET_MS = 2_000;
/** The count is written to /data before a request leaves, waited for this long at most. */
export const SAVE_BUDGET_MS = 1_000;
/** getConfig() retried without end: 5 s, doubled up to 60 s. */
export const CONFIG_RETRY_MIN_MS = 5_000;
export const CONFIG_RETRY_MAX_MS = 60_000;
/** A synthesis arriving before the configuration was read waits for it this long at most. */
export const CONFIG_WAIT_MS = 3_000;

/** Daily limit in UTF-8 bytes of text: 20,000 bytes cost 0.30 USD at 15 USD per million. */
export const DEFAULT_DAILY_LIMIT = 20_000;
export const MIN_DAILY_LIMIT = 500;
export const MAX_DAILY_LIMIT = 10_000_000;
/**
 * While /data was never read (unreadable, read-only volume, not mounted) or
 * cannot be written, the count may be lost at a restart: the day's budget is
 * then the smaller of the daily limit and this many bytes (0.03 USD).
 */
export const FALLBACK_DAILY_BYTES = 2000;
