// -----------------------------------------------------------------------------
// Every text shown to the user, in English and French. `{name}` placeholders
// are filled by `t`. No text carries a key, a secret or the spoken text.
// -----------------------------------------------------------------------------

export const ALL_TEXTS = {
  // Status (Configuration screen).
  not_configured: {
    en: 'Enter the API key of your Fish Audio account.',
    fr: 'Saisissez la clé d’API de votre compte Fish Audio.',
  },
  key_invalid: {
    en: 'The API key is not valid (16 to 256 letters, digits, “-” or “_”, no space).',
    fr: 'La clé d’API n’est pas valide (16 à 256 lettres, chiffres, « - » ou « _ », sans espace).',
  },
  model_invalid: { en: 'Unknown Fish Audio model.', fr: 'Modèle Fish Audio inconnu.' },
  voice_invalid: {
    en: 'A voice is not valid: paste the 32-character identifier of a Fish Audio voice, or the address of its page (fish.audio/m/…).',
    fr: 'Une voix n’est pas valide : collez l’identifiant de 32 caractères d’une voix Fish Audio, ou l’adresse de sa page (fish.audio/m/…).',
  },
  language_invalid: { en: 'Unknown default language.', fr: 'Langue par défaut inconnue.' },
  speed_invalid: { en: 'Unknown speaking speed.', fr: 'Vitesse de parole inconnue.' },
  limit_invalid: {
    en: 'The daily limit must be a whole number between 500 and 10,000,000 bytes.',
    fr: 'La limite quotidienne doit être un nombre entier de 500 à 10 000 000 octets.',
  },
  max_text_invalid: {
    en: 'The maximum length of a text must be a whole number between 100 and 4,000 bytes.',
    fr: 'La longueur maximale d’un texte doit être un nombre entier de 100 à 4 000 octets.',
  },
  config_unread: {
    en: 'The configuration could not be read from Gladys yet; trying again.',
    fr: 'La configuration n’a pas encore pu être lue depuis Gladys ; nouvel essai en cours.',
  },
  ready: {
    en: 'Ready. The key is checked by Fish Audio at the first announcement or with the Test button.',
    fr: 'Prêt. La clé est vérifiée par Fish Audio à la première annonce ou avec le bouton Tester.',
  },
  not_persisted: {
    en: 'Ready, but the daily counter is not saved (/data unread, read-only or slow): only a reserve budget of {limit} bytes is allowed today until it is.',
    fr: 'Prêt, mais le compteur quotidien n’est pas enregistré (/data non lu, en lecture seule ou lent) : seul un budget de secours de {limit} octets est permis aujourd’hui tant qu’il ne l’est pas.',
  },
  limit_fallback: {
    en: 'The reserve budget of {limit} bytes of text is reached ({used} sent today, UTC) while /data is unread or cannot be written: nothing more is sent until it works again, or tomorrow (UTC).',
    fr: 'Le budget de secours de {limit} octets de texte est atteint ({used} envoyés aujourd’hui, UTC) alors que /data est illisible ou non inscriptible : plus rien n’est envoyé tant qu’il ne refonctionne pas, ou avant demain (UTC).',
  },
  working: {
    en: 'Fish Audio answered (model {model}); {used} bytes of text sent today (UTC).',
    fr: 'Fish Audio a répondu (modèle {model}) ; {used} octets de texte envoyés aujourd’hui (UTC).',
  },
  refused: {
    en: 'Fish Audio refused this API key (HTTP 401: wrong, deleted or regenerated key). Nothing is sent with it until the key changes or the Test button succeeds.',
    fr: 'Fish Audio a refusé cette clé d’API (HTTP 401 : clé erronée, supprimée ou régénérée). Plus rien n’est envoyé avec elle tant que la clé ne change pas ou que le bouton Tester ne réussit pas.',
  },
  denied: {
    en: 'Fish Audio denied the synthesis (HTTP 403). The key itself is not taken as refused.',
    fr: 'Fish Audio a refusé la synthèse (HTTP 403). La clé elle-même n’est pas tenue pour refusée.',
  },
  no_credit: {
    en: 'Fish Audio says the account has no API credit left (HTTP 402): add credit on fish.audio. No request before {time} (UTC).',
    fr: 'Fish Audio indique que le compte n’a plus de crédit d’API (HTTP 402) : ajoutez du crédit sur fish.audio. Aucune requête avant {time} (UTC).',
  },
  paused: {
    en: 'Fish Audio asked to slow down or failed: no request before {time} (UTC).',
    fr: 'Fish Audio a demandé de ralentir ou a échoué : aucune requête avant {time} (UTC).',
  },
  invalid: {
    en: 'Fish Audio refused the request ({detail}): check the voice identifiers.',
    fr: 'Fish Audio a refusé la requête ({detail}) : vérifiez les identifiants des voix.',
  },
  timeout: {
    en: 'Fish Audio did not answer in time.',
    fr: 'Fish Audio n’a pas répondu à temps.',
  },
  network: {
    en: 'Fish Audio could not be reached, or the connection was cut (network).',
    fr: 'Fish Audio est injoignable, ou la connexion a été coupée (réseau).',
  },
  bad_answer: {
    en: 'Fish Audio sent an answer that is not an MP3 clip.',
    fr: 'Fish Audio a envoyé une réponse qui n’est pas un clip MP3.',
  },
  too_large: {
    en: 'The clip is larger than the 5 MB Gladys accepts.',
    fr: 'Le clip dépasse les 5 Mo acceptés par Gladys.',
  },
  limit_reached: {
    en: 'The daily limit of {limit} bytes of text is reached ({used} sent today, UTC): nothing more is sent before tomorrow (UTC) or a higher limit.',
    fr: 'La limite quotidienne de {limit} octets de texte est atteinte ({used} envoyés aujourd’hui, UTC) : plus rien n’est envoyé avant demain (UTC) ou une limite plus haute.',
  },
  busy: {
    en: 'Too many announcements at once: this one was not sent.',
    fr: 'Trop d’annonces à la fois : celle-ci n’a pas été envoyée.',
  },
  empty_text: {
    en: 'Nothing to say: the text is empty.',
    fr: 'Rien à dire : le texte est vide.',
  },
  stopped: {
    en: 'The integration is stopping.',
    fr: 'L’intégration s’arrête.',
  },
  // The Test button.
  test_ok: {
    en: 'Fish Audio answered: model {model}, voice {voice}, {size} KB of MP3 in {ms} ms. Nothing is played here: try a “Play a notification” scene action.',
    fr: 'Fish Audio a répondu : modèle {model}, voix {voice}, {size} Ko de MP3 en {ms} ms. Rien n’est joué ici : essayez l’action de scène « Jouer une notification ».',
  },
  default_voice: {
    en: 'Fish Audio default',
    fr: 'par défaut de Fish Audio',
  },
  test_sentence_en: {
    en: 'Hello, this is Fish Audio speaking for Gladys.',
    fr: 'Hello, this is Fish Audio speaking for Gladys.',
  },
  test_sentence_fr: {
    en: 'Bonjour, ici Fish Audio qui parle pour Gladys.',
    fr: 'Bonjour, ici Fish Audio qui parle pour Gladys.',
  },
  test_sentence_de: {
    en: 'Hallo, hier spricht Fish Audio für Gladys.',
    fr: 'Hallo, hier spricht Fish Audio für Gladys.',
  },
};

/** The text of `key` in `lang` ('fr' or English), placeholders filled. */
export function t(key, lang = 'en', vars = {}) {
  const entry = ALL_TEXTS[key] ?? ALL_TEXTS.network;
  const text = lang === 'fr' ? entry.fr : entry.en;
  return text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

/** Both languages, for setConnectionStatus and the action results. */
export function both(key, vars = {}) {
  return { en: t(key, 'en', vars), fr: t(key, 'fr', vars) };
}
