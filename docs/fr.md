# Fish Audio

Donne à Gladys les voix de **Fish Audio** (sa bibliothèque de voix, ou une voix que vous y avez clonée) pour ses
annonces (l’action de scène « Jouer une notification ») et la réponse de l’assistant vocal, avec **la clé d’API de
votre propre compte Fish Audio**. Non officielle : sans lien avec Fish Audio.

Cette intégration n’a encore jamais été testée avec un vrai compte Fish Audio : elle a été écrite d’après la
documentation de l’API Fish Audio (docs.fish.audio, « Text to Speech », décembre 2026) et testée contre une
imitation locale de cette API.

## Ce qu’elle fait

Gladys envoie un texte (2 000 caractères au plus) et la langue de l’utilisateur. L’intégration prend la voix
choisie pour cette langue (français, anglais ou allemand ; sinon la voix de la « Langue si inconnue »), demande à
Fish Audio un clip MP3 (128 kbit/s) avec le modèle choisi, et le remet à Gladys, qui le joue sur vos enceintes.

Ensuite, dans Gladys, ouvrez **Intégrations → Intelligence artificielle**, carte **Voix**, et choisissez
**Fish Audio**.

Limites de Gladys elle-même (pas de cette intégration) : le clip est servi aux enceintes de votre réseau local, et
la réponse de l’assistant vocal reste en texte dans une page HTTPS (voir la documentation de Gladys).

## Ce que cela coûte

L’API Fish Audio est facturée **à l’octet de texte UTF-8**, sur le crédit d’API de votre compte (tarifs sur
[docs.fish.audio](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits), décembre 2026) : environ 15 USD le million d’octets pour les trois modèles proposés ici (`s3-pro`, `s2.1-pro`, `s2-pro`).
Une lettre sans accent fait 1 octet, une lettre accentuée 2, un caractère chinois 3. Les abonnements de
l’application Fish Audio n’incluent pas l’usage de l’API : ajoutez du crédit d’API.

Pour garder la facture sous contrôle :

- **Longueur maximale d’un texte** (1 000 octets par défaut, environ une minute de parole) : un texte plus long est
  coupé avant l’envoi, sur une espace s’il y en a une dans la seconde moitié.
- **Limite quotidienne** (20 000 octets par défaut, au plus environ 0,30 USD par jour) : comptée en mémoire avant
  le départ de chaque requête, et écrite dans `/data` (écriture attendue 1 s au plus) ; une fois atteinte, plus
  rien n’est envoyé avant le jour suivant (UTC) ou une limite plus haute. Une requête qui a pu être facturée (pas
  de réponse, connexion coupée, clip inutilisable) reste comptée ; une requête à laquelle Fish Audio a répondu par
  un code d’erreur ne l’est pas. Une annonce n’est pas retenue par `/data` plus de 3 s (2 s au plus pour la première
  lecture, 1 s pour une écriture). Tant que `/data` n’a pas pu être lu (illisible, en lecture seule, mal monté) ou
  ne peut pas être écrit, le compte pourrait être perdu au redémarrage : l’intégration n’a alors qu’un **budget de
  secours** pour le jour, le plus petit entre votre limite quotidienne et 2 000 octets (environ 0,03 USD), chaque
  requête étant comptée en mémoire. Au-delà, rien n’est envoyé et le statut le dit ; cela se lève dès que `/data`
  est relu ou réécrit. Un `/data` réellement vide (premier démarrage) garde la limite normale. Une coupure de
  courant ou un plantage au mauvais moment peut perdre le compte d’une requête.
- Le même texte dans la même voix, la même langue, le même modèle et la même vitesse est rejoué depuis la mémoire (7 jours, 50
  clips, perdus au redémarrage), sans être facturé deux fois ; demandé plusieurs fois à la fois (une scène qui
  annonce sur plusieurs enceintes), il ne fait qu’une requête dont tous partagent la réponse.
- Au plus 2 requêtes à la fois (la formule à l’usage en permet 5) et 8 en attente ; au-delà, au même moment, elles
  sont refusées (« Trop d’annonces à la fois »).
- Pas de nouvel essai : une requête qui a pu partir n’est pas renvoyée par l’intégration (elle pourrait être
  facturée deux fois).
- Fish Audio s’arrête de lui-même quand le crédit est épuisé (HTTP 402) ; gardez un petit crédit, et la recharge
  automatique de Fish Audio coupée si vous voulez un arrêt net.

## Créer la clé d’API

1. Créez un compte sur [fish.audio](https://fish.audio), ouvrez **API Keys**
   ([fish.audio/app/api-keys](https://fish.audio/app/api-keys/)) et créez une clé.
2. Ajoutez du crédit d’API (la facturation **API**, distincte des abonnements).
3. Choisissez des voix dans la bibliothèque (ou clonez la vôtre) : l’identifiant d’une voix est fait des 32
   caractères de l’adresse de sa page, `https://fish.audio/m/<identifiant>`. Collez l’identifiant ou l’adresse
   entière.

## Configuration

| Champ                                 | Rôle                                                                                                                                          |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Clé d’API                             | Gardée par Gladys dans sa base, jamais réaffichée, envoyée seulement à Fish Audio (comme jeton `Bearer`).                                     |
| Modèle                                | `s3-pro` (par défaut), `s2.1-pro` ou `s2-pro`, tous environ 15 USD le million d’octets.                                                       |
| Voix française / anglaise / allemande | Facultatif. L’identifiant (ou l’adresse de la page) d’une voix Fish Audio. Vide : la voix de la langue par défaut, sinon celle de Fish Audio. |
| Langue si inconnue                    | La voix utilisée quand Gladys n’envoie pas de langue ou une autre.                                                                            |
| Vitesse de parole                     | De 0,8× à 1,25× (`prosody.speed`).                                                                                                            |
| Limite quotidienne (octets de texte)  | De 500 à 10 000 000 ; 20 000 par défaut.                                                                                                      |
| Longueur maximale d’un texte (octets) | De 100 à 4 000 ; 1 000 par défaut.                                                                                                            |

Le bouton **Tester la voix** demande à Fish Audio une courte phrase (environ 50 octets facturés) avec les réglages
enregistrés et dit combien de temps cela a pris. Rien n’est joué. Il compte dans la limite quotidienne et attend
la fin d’une pause comme une annonce.

## En cas de problème

Le statut de l’écran Configuration dit pourquoi :

- **Fish Audio a refusé cette clé d’API** (HTTP 401 : clé erronée, supprimée ou régénérée) : plus rien n’est
  envoyé avec elle, même après un redémarrage (une fois `/data` lu), tant que vous ne saisissez pas une autre clé
  ou que le bouton **Tester** ne réussit pas (il envoie quand même). `/data` ne garde que deux empreintes de 8 bits
  d’un condensé salé de la clé refusée, jamais la clé : une nouvelle clé est essayée aussitôt ; après un
  redémarrage, une autre clé a 1 chance sur 65 536 de paraître refusée, et le bouton Tester l’efface alors.
- **Plus de crédit d’API** (HTTP 402) : ajoutez du crédit sur fish.audio. Aucune requête pendant 60 s, puis 2,
  4… minutes jusqu’à 1 heure tant que cela dure ; le bouton Tester attend aussi. Ce n’est pas un refus de la clé.
- **Refusé** (HTTP 403) : pas un refus de la clé ; l’annonce suivante réessaie.
- **Ralentir / Fish Audio en échec** (HTTP 429 ou 5xx) : aucune requête pendant 60 s, puis 2, 4… minutes jusqu’à
  1 heure si cela dure (plus longtemps quand la réponse porte un `Retry-After`, 6 heures au plus) ; le bouton
  Tester attend aussi. La pause est gardée dans `/data` au redémarrage ; un succès y met fin.
- **Fish Audio a refusé la requête** (HTTP 400, 404, 422 ou un autre 4xx) : le plus souvent un identifiant de voix
  qui n’existe pas ; seul le code est affiché (le corps de la réponse pourrait citer votre texte) ; rien n’est
  compté.
- **Injoignable, ou connexion coupée** : une coupure après le départ de la requête reste comptée.
- **N’a pas répondu à temps** : Gladys attend 30 s ; l’intégration abandonne à 25 s.
- **Pas un clip MP3** : la réponse est refusée (et reste comptée : elle a pu être facturée).

## Vie privée

Le texte à dire est envoyé à Fish Audio. L’intégration ne l’écrit jamais dans les journaux ni dans `/data`
(seulement sa longueur en octets) ; les clips restent en mémoire seulement. Une redirection depuis l’adresse de
Fish Audio n’est jamais suivie : la clé ne part nulle part ailleurs.

Fish Audio et son logo sont des marques de Hanabi AI Inc. Cette intégration est non officielle, sans lien avec Hanabi AI Inc. ni approuvée par Hanabi AI Inc.
