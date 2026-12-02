// -----------------------------------------------------------------------------
// Fish Audio text to speech through its official REST API
// (POST https://api.fish.audio/v1/tts, the API key as a Bearer token, the
// model in the `model` header, JSON in, MP3 out). One request per call, never
// retried (a retried synthesis may be billed twice and the answer has to fit
// the Gladys deadline); redirects never followed (the Authorization header
// would follow them); the clip read no further than 5 MB. Every failure
// becomes a SpeechError whose `kind` drives the app; its message never
// carries the key nor the body of the answer (it may quote the text).
// -----------------------------------------------------------------------------

import { ENDPOINT, MAX_AUDIO_BYTES, MP3_BITRATE } from './constants.js';

export class SpeechError extends Error {
  /**
   * @param {'refused'|'denied'|'no_credit'|'throttled'|'unavailable'|'invalid'|'timeout'|'network'|'bad_answer'|'too_large'} kind
   */
  constructor(kind, { status, code, detail, retryAfterMs, sent = true } = {}) {
    super(`Fish Audio: ${kind}${code ? ` (${code})` : ''}`);
    this.name = 'SpeechError';
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.retryAfterMs = retryAfterMs;
    // false only when the request certainly never reached Fish Audio.
    this.sent = sent;
  }
}

// The connection itself failed: nothing left this machine.
const NOT_SENT = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'UND_ERR_CONNECT_TIMEOUT',
]);

// The documentation does not name the content type of the clip: an MP3 type,
// a generic binary one or none, then the first bytes must be an MP3.
const AUDIO_TYPES = new Set([
  '',
  'audio/mpeg',
  'audio/mp3',
  'audio/mpeg3',
  'audio/x-mpeg',
  'audio/x-mp3',
  'application/octet-stream',
]);

/** An MP3 starts with an ID3 tag or an MPEG audio frame sync (11 bits set). */
export function looksLikeMp3(buf) {
  if (buf.length < 3) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true; // "ID3"
  return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
}

/** Seconds of a Retry-After header (numbers only), bounded by the caller. */
function retryAfterOf(headers) {
  const raw = headers?.get?.('retry-after');
  if (typeof raw !== 'string' || !/^\d{1,6}$/.test(raw.trim())) return undefined;
  return Number(raw.trim()) * 1000;
}

/** The SpeechError of an HTTP status other than 200 (the body is never read). */
export function classifyStatus(status, headers, type) {
  // `redirect: 'manual'` gives an opaque redirect (type "opaqueredirect",
  // status 0): a 3xx the integration never follows, so not a status of Fish Audio.
  if (type === 'opaqueredirect' || status === 0) {
    return new SpeechError('bad_answer', { status: 0, code: 'redirect' });
  }
  const code = `HTTP ${status}`;
  // 401: "No permission": the key is wrong or revoked.
  if (status === 401) return new SpeechError('refused', { status, code });
  // 402: "No payment": no API credit left. Not a refusal of the key.
  if (status === 402) {
    return new SpeechError('no_credit', { status, code, retryAfterMs: retryAfterOf(headers) });
  }
  // 403: not documented; never a refusal of the key.
  if (status === 403) return new SpeechError('denied', { status, code });
  if (status === 429) {
    return new SpeechError('throttled', { status, code, retryAfterMs: retryAfterOf(headers) });
  }
  if (status >= 500) {
    return new SpeechError('unavailable', { status, code, retryAfterMs: retryAfterOf(headers) });
  }
  if (status >= 300 && status < 400) return new SpeechError('bad_answer', { status, code });
  // 400, 404, 422, others: the voice, the model, the request.
  return new SpeechError('invalid', { status, code, detail: code });
}

/** The SpeechError of a failed fetch (no HTTP answer). */
export function classifyNetwork(err, signal) {
  if (err instanceof SpeechError) return err;
  if (signal?.aborted || err?.name === 'AbortError' || err?.name === 'TimeoutError') {
    return new SpeechError('timeout', { code: 'timeout' });
  }
  const code = err?.cause?.code ?? err?.code;
  const known = typeof code === 'string' && /^[A-Z_]{2,40}$/.test(code) ? code : 'network';
  return new SpeechError('network', { code: known, sent: !NOT_SENT.has(code) });
}

/** Reads a fetch body to a Buffer, never past `max` bytes; `signal` aborts it. */
export async function readBounded(body, max, signal) {
  if (!body) return Buffer.alloc(0);
  const reader = body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) {
        reader.cancel().catch(() => {});
        throw new SpeechError('too_large', { code: 'too_large' });
      }
      chunks.push(value);
    }
  } catch (err) {
    if (err instanceof SpeechError) throw err;
    reader.cancel().catch(() => {});
    throw classifyNetwork(err, signal);
  }
  return Buffer.concat(chunks, size);
}

/** The JSON body of a request (only documented fields). */
export function buildBody({ text, voice, speed, language }) {
  const body = {
    text,
    format: 'mp3',
    mp3_bitrate: MP3_BITRATE,
    normalize: true,
    latency: 'balanced',
  };
  if (voice) body.reference_id = voice;
  if (speed !== '1') body.prosody = { speed: Number(speed) };
  if (language) body.language = language;
  return body;
}

/**
 * One client per key: `synthesize` resolves `{ audio }` (Fish Audio does not
 * say how many bytes it billed: the app counts them).
 * @param {{ key: string, endpoint?: string, userAgent: string, fetch?: typeof fetch }} options
 */
export function createSpeech({ key, endpoint = ENDPOINT, userAgent, fetch: fetchImpl = fetch }) {
  return {
    /** @param {{ text: string, voice: string, model: string, speed: string, language?: string, signal: AbortSignal }} request */
    async synthesize({ text, voice, model, speed, language, signal }) {
      let res;
      try {
        res = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            model,
            'User-Agent': userAgent,
            Accept: 'audio/mpeg',
          },
          body: JSON.stringify(buildBody({ text, voice, speed, language })),
          redirect: 'manual',
          signal,
        });
      } catch (err) {
        throw classifyNetwork(err, signal);
      }
      if (res.status !== 200 || res.type === 'opaqueredirect') {
        res.body?.cancel().catch(() => {});
        throw classifyStatus(res.status, res.headers, res.type);
      }
      const type = String(res.headers.get('content-type') ?? '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      if (!AUDIO_TYPES.has(type)) {
        res.body?.cancel().catch(() => {});
        throw new SpeechError('bad_answer', { code: 'content_type' });
      }
      const length = Number(res.headers.get('content-length'));
      if (Number.isFinite(length) && length > MAX_AUDIO_BYTES) {
        res.body?.cancel().catch(() => {});
        throw new SpeechError('too_large', { code: 'too_large' });
      }
      const audio = await readBounded(res.body, MAX_AUDIO_BYTES, signal);
      if (audio.length === 0) throw new SpeechError('bad_answer', { code: 'empty' });
      if (!looksLikeMp3(audio)) throw new SpeechError('bad_answer', { code: 'not_mp3' });
      return { audio };
    },
    destroy() {},
  };
}
