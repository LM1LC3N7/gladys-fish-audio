// -----------------------------------------------------------------------------
// Entry point: SDK wiring only. FishAudioApp (src/app.js) registers its
// handlers BEFORE connect(); /data holds the daily count, the pause and the
// refused key (src/store.js); Fish Audio is reached through src/fish.js.
//
// Environment variables provided by the Gladys supervisor, read by the SDK:
// GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN, GLADYS_INTEGRATION_SELECTOR.
// -----------------------------------------------------------------------------

import { readFileSync } from 'node:fs';
import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { FishAudioApp } from './src/app.js';
import { createSpeech } from './src/fish.js';
import { FileStore } from './src/store.js';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const gladys = new GladysIntegration();
const app = new FishAudioApp({
  gladys,
  logger,
  store: new FileStore(),
  createSpeech,
  userAgent: `gladys-fish-audio/${version} (+https://github.com/LM1LC3N7/gladys-fish-audio)`,
});

gladys.handleShutdown(() => app.stop());

logger.info('Starting the Fish Audio integration...');
app.start().catch((err) => {
  logger.error(`Initial connection failed (${err?.name ?? 'Error'})`);
  process.exit(1);
});
